package controllers

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/gorilla/websocket"
	"github.com/suhailkassar11/image_processing_system/initializers"
	"github.com/suhailkassar11/image_processing_system/models"
	"golang.org/x/crypto/bcrypt"
	"golang.org/x/oauth2"
	"golang.org/x/oauth2/google"
	googleOauth2 "google.golang.org/api/oauth2/v2"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// ------------------- Structs -------------------

type JoinRoomMessage struct {
	Type  string `json:"type"` // "join"
	Email string `json:"email"`
	Room  string `json:"room"`
}

type JoinedRoomMessage struct {
	Type     string `json:"type"` // "joined"
	Email    string `json:"email"`
	SocketId string `json:"socketId"`
}

type SessionDescription struct {
	Type string `json:"type"` // "offer" or "answer"
	SDP  string `json:"sdp"`
}

type IncomingCall struct {
	Type         string             `json:"type"`         // "call"
	PeerSocketId string             `json:"peerSocketId"` // target socket
	Offer        SessionDescription `json:"offer"`
}
type CallAccepted struct {
	Type         string             `json:"type"`         // "call"
	PeerSocketId string             `json:"peerSocketId"` // target socket
	Answer       SessionDescription `json:"answer"`
}

// ------------------- Globals -------------------

var (
	emailToConn = make(map[string]*websocket.Conn)            // email → conn
	connToEmail = make(map[*websocket.Conn]string)            // conn → email
	roomToUsers = make(map[string]map[string]*websocket.Conn) // room → {email → conn}
	connToID    = make(map[*websocket.Conn]string)            // conn → socketId
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

// ------------------- Signalling -------------------

func Signalling(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Println("Upgrade error:", err)
		return
	}

	socketId := uuid.NewString()
	connToID[conn] = socketId

	defer func() {
		// Cleanup on disconnect
		conn.Close()
		email := connToEmail[conn]
		delete(connToID, conn)
		delete(connToEmail, conn)
		delete(emailToConn, email)

		for _, users := range roomToUsers {
			for e, c := range users {
				if c == conn {
					delete(users, e)
				}
			}
		}

		log.Printf("⚡ Connection closed: %s", email)
	}()

	for {
		_, msg, err := conn.ReadMessage()
		if err != nil {
			log.Println("Read error:", err)
			break
		}

		// Try parsing join message first
		var joinMsg JoinRoomMessage
		if err := json.Unmarshal(msg, &joinMsg); err == nil && joinMsg.Type == "join" {
			handleJoin(conn, joinMsg)
			continue
		}

		// Try parsing call message
		var callMsg IncomingCall
		if err := json.Unmarshal(msg, &callMsg); err == nil && callMsg.Type == "call" {
			handleCall(conn, callMsg)
			continue
		}
		var acceptMsg CallAccepted
		if err := json.Unmarshal(msg, &acceptMsg); err == nil && acceptMsg.Type == "callAccepted" {
			handleCallAccept(conn, acceptMsg)
			continue
		}

		log.Println("Unknown message type or JSON parse failed:", string(msg))
	}
}

// ------------------- Handlers -------------------

func handleJoin(conn *websocket.Conn, joinMsg JoinRoomMessage) {
	fmt.Printf("%s wants to join room %s\n", joinMsg.Email, joinMsg.Room)

	emailToConn[joinMsg.Email] = conn
	connToEmail[conn] = joinMsg.Email

	// Add to room mapping
	if _, ok := roomToUsers[joinMsg.Room]; !ok {
		roomToUsers[joinMsg.Room] = make(map[string]*websocket.Conn)
	}

	// Broadcast "joined" to other users in the room
	notify := JoinedRoomMessage{
		Type:     "joined",
		Email:    joinMsg.Email,
		SocketId: connToID[conn],
	}
	notifyBytes, _ := json.Marshal(notify)

	for email, c := range roomToUsers[joinMsg.Room] {
		if email == joinMsg.Email {
			continue
		}
		if err := c.WriteMessage(websocket.TextMessage, notifyBytes); err != nil {
			log.Println("Broadcast error:", err)
			c.Close()
			delete(roomToUsers[joinMsg.Room], email)
		}
	}

	// Add current user to room
	roomToUsers[joinMsg.Room][joinMsg.Email] = conn

	// Confirm join to self
	respBytes, _ := json.Marshal(joinMsg)
	if err := conn.WriteMessage(websocket.TextMessage, respBytes); err != nil {
		log.Println("Write error:", err)
	}
}

func handleCall(conn *websocket.Conn, callMsg IncomingCall) {
	fmt.Printf("📞 Incoming call from %s to %s\n", connToID[conn], callMsg.PeerSocketId)

	// Find target connection
	var targetConn *websocket.Conn
	for c, id := range connToID {
		if id == callMsg.PeerSocketId {
			targetConn = c
			break
		}
	}

	if targetConn != nil {
		// Forward the offer
		response := IncomingCall{
			Type:         "incomingCall",
			PeerSocketId: connToID[conn], // sender's socketId
			Offer:        callMsg.Offer,
		}
		respBytes, _ := json.Marshal(response)

		if err := targetConn.WriteMessage(websocket.TextMessage, respBytes); err != nil {
			log.Println("Forward error:", err)
			targetConn.Close()
		}
	} else {
		log.Println("Target socket not found:", callMsg.PeerSocketId)
	}
}
func handleCallAccept(conn *websocket.Conn, acceptMsg CallAccepted) {
	fmt.Printf("📞 Incoming call from %s to %s\n", connToID[conn], acceptMsg.PeerSocketId)

	// Find target connection
	var targetConn *websocket.Conn
	for c, id := range connToID {
		if id == acceptMsg.PeerSocketId {
			targetConn = c
			break
		}
	}

	if targetConn != nil {
		// Forward the offer
		response := CallAccepted{
			Type:         "callAccepted",
			PeerSocketId: connToID[conn], // sender's socketId
			Answer:       acceptMsg.Answer,
		}
		respBytes, _ := json.Marshal(response)

		if err := targetConn.WriteMessage(websocket.TextMessage, respBytes); err != nil {
			log.Println("Forward error:", err)
			targetConn.Close()
		}
	} else {
		log.Println("Target socket not found:", acceptMsg.PeerSocketId)
	}
}

func GetOrCreateSession(c *gin.Context) {
	// ✅ User must be authenticated, but we don't tie session to user
	_, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	studioIdStr := c.Param("studioId")
	studioId, err := strconv.ParseUint(studioIdStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid studio ID"})
		return
	}

	// 🔍 Check if session already exists for this studio
	var session models.Session
	err = initializers.DB.
		Where("studio_id = ? AND ended_at IS NULL", studioId).
		First(&session).Error

	if err == nil {
		// ✅ Active session exists → reuse it
		c.JSON(http.StatusOK, gin.H{
			"message":      "Active session found",
			"session_code": session.SessionCode,
		})
		return
	}

	if err != gorm.ErrRecordNotFound {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// ❌ No active session → create new one
	sessionCode, err := generateRandomString(12)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate session code"})
		return
	}

	newSession := models.Session{
		StudioID:    uint(studioId),
		SessionCode: sessionCode,
	}
	now := time.Now()
	newSession.StartedAt = &now

	if err := initializers.DB.Create(&newSession).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create session"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":      "New session created",
		"session_code": sessionCode,
	})
}

var googleOauthConfig *oauth2.Config
var oauthStateString = "randomstatestring" // In production, generate a random, non-guessable string

func init() {
	initializers.LoadEnvVariables()
	redirectURL := os.Getenv("GOOGLE_REDIRECT_URL")
	log.Printf("Initializing Google OAuth: RedirectURL from env is '%s'", redirectURL)
	googleOauthConfig = &oauth2.Config{
		RedirectURL:  redirectURL,
		ClientID:     os.Getenv("GOOGLE_CLIENT_ID"),
		ClientSecret: os.Getenv("GOOGLE_CLIENT_SECRET"),
		Scopes:       []string{"https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/userinfo.profile"},
		Endpoint:     google.Endpoint,
	}
}

func generateRandomString(length int) (string, error) {
	b := make([]byte, length)
	_, err := rand.Read(b)
	if err != nil {
		return "", fmt.Errorf("failed to generate random string: %v", err)
	}
	// Encode to base64 and trim to alphanumeric characters
	s := base64.RawURLEncoding.EncodeToString(b)
	s = strings.Trim(s, "=") // Remove padding
	// Keep only alphanumeric characters
	var alphanumeric string
	for _, r := range s {
		if (r >= 'a' && r <= 'z') || (r >= 'A' && r <= 'Z') || (r >= '0' && r <= '9') {
			alphanumeric += string(r)
		}
	}
	// Ensure length is met
	if len(alphanumeric) < length {
		return "", fmt.Errorf("generated string too short")
	}
	return alphanumeric[:length], nil
}

func CreateUser(c *gin.Context) {
	var user models.User
	err := c.BindJSON(&user)
	if err != nil {
		c.JSON(400, gin.H{"error": err.Error(), "message": "please pass the correct value"})
		return
	}
	var existingUser models.User
	err = initializers.DB.Where("email = ?", user.Email).First(&existingUser).Error
	if err == nil {
		c.JSON(400, gin.H{"message": "user already exists"})
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(400, gin.H{"error": err.Error(), "message": "error encrypting the password"})
		return
	}
	user.Password = string(hashedPassword)

	err = initializers.DB.Create(&user).Error
	if err != nil {
		c.JSON(400, gin.H{"error": err.Error(), "message": "unable to insert user in database"})
		return
	}
	c.JSON(200, gin.H{"message": "user created successfully"})
}

func LoginUser(c *gin.Context) {
	var userLogin models.UserLogin
	err := c.BindJSON(&userLogin)
	if err != nil {
		c.JSON(400, gin.H{"error": err.Error(), "message": "error in bind json"})
		return
	}

	var user models.User
	err = initializers.DB.Where("email = ?", userLogin.Email).First(&user).Error
	if err != nil {
		c.JSON(400, gin.H{"error": err.Error(), "message": "user not found"})
		return
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(userLogin.Password))
	if err != nil {
		c.JSON(400, gin.H{"error": err.Error(), "message": "password is invalid"})
		return
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"id":    user.ID,
		"email": user.Email,
		"exp":   time.Now().Add(time.Hour * 72).Unix(),
	})

	tokenString, err := token.SignedString([]byte(initializers.SecretKey))
	if err != nil {
		c.JSON(400, gin.H{"error": err.Error(), "message": "token is invalid"})
		return
	}

	// Set the token in an HTTP-only, secure cookie
	c.SetCookie("auth_token", tokenString, 3600*72, "/", "localhost", false, true)

	// Create a response struct to exclude the Password field
	type UserResponse struct {
		ID       uint   `json:"id"`
		Email    string `json:"email"`
		Username string `json:"username"`
	}

	userResponse := UserResponse{
		ID:       user.ID,
		Email:    user.Email,
		Username: user.Username,
	}

	c.JSON(200, gin.H{
		"message": "user login successfully",
		"user":    userResponse,
	})
}

func GoogleLogin(c *gin.Context) {
	url := googleOauthConfig.AuthCodeURL(oauthStateString)
	c.Redirect(http.StatusTemporaryRedirect, url)
}

func GoogleCallback(c *gin.Context) {
	state := c.Query("state")
	if state != oauthStateString {
		log.Println("invalid oauth state from google callback")
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid state"})
		return
	}

	code := c.Query("code")
	token, err := googleOauthConfig.Exchange(context.Background(), code)
	if err != nil {
		log.Printf("oauthConf.Exchange() failed with '%s'\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to exchange token"})
		return
	}

	client := googleOauthConfig.Client(context.Background(), token)
	userInfoResp, err := client.Get("https://www.googleapis.com/oauth2/v2/userinfo")
	if err != nil {
		log.Printf("client.Get() failed with '%s'\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get user info"})
		return
	}
	defer userInfoResp.Body.Close()

	userInfoBytes, err := io.ReadAll(userInfoResp.Body)
	if err != nil {
		log.Printf("io.ReadAll() failed with '%s'\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read user info"})
		return
	}

	var userInfo googleOauth2.Userinfo
	err = json.Unmarshal(userInfoBytes, &userInfo)
	if err != nil {
		log.Printf("json.Unmarshal() failed with '%s'\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse user info"})
		return
	}

	var user models.User
	err = initializers.DB.Where("email = ?", userInfo.Email).First(&user).Error
	if err != nil { // User not found, create new user
		newUser := models.User{
			Email:    userInfo.Email,
			Username: userInfo.Name,
			Password: "", // Dummy password not needed for Google auth
		}
		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(time.Now().String()), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "message": "error encrypting the password"})
			return
		}
		newUser.Password = string(hashedPassword)

		createErr := initializers.DB.Create(&newUser).Error
		if createErr != nil {
			log.Printf("Failed to create user: %s\n", createErr)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
			return
		}
		user = newUser
	}

	// Generate JWT token for the user
	jwtToken := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"id":    user.ID,
		"email": user.Email,
		"exp":   time.Now().Add(time.Hour * 72).Unix(),
	})

	tokenString, err := jwtToken.SignedString([]byte(initializers.SecretKey))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "message": "Failed to generate token"})
		return
	}

	// Set the token in an HTTP-only cookie
	c.SetCookie("auth_token", tokenString, 3600*72, "/", "localhost", false, true)

	c.Redirect(http.StatusTemporaryRedirect, "http://localhost:5173/dashboard/home")
}

func GetMe(c *gin.Context) {
	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in context, unauthorized"})
		return
	}

	userID, ok := userIDInterface.(uint)
	if !ok {
		if userIDFloat, okFloat := userIDInterface.(float64); okFloat {
			userID = uint(userIDFloat)
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User ID in context is of an unexpected type"})
			return
		}
	}

	var user models.User
	err := initializers.DB.First(&user, userID).Error
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	type UserResponse struct {
		ID       uint   `json:"id"`
		Email    string `json:"email"`
		Username string `json:"username"`
	}

	userResponse := UserResponse{
		ID:       user.ID,
		Email:    user.Email,
		Username: user.Username,
	}

	c.JSON(http.StatusOK, gin.H{"user": userResponse})
}

func LogoutUser(c *gin.Context) {
	c.SetCookie("auth_token", "", -1, "/", "localhost", false, true)
	c.JSON(http.StatusOK, gin.H{"message": "Successfully logged out"})
}

func CreateStudio(c *gin.Context) {
	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in context, unauthorized"})
		return
	}

	userID, ok := userIDInterface.(uint)
	if !ok {
		if userIDFloat, okFloat := userIDInterface.(float64); okFloat {
			userID = uint(userIDFloat)
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User ID in context is of an unexpected type"})
			return
		}
	}

	type StudioRequest struct {
		StudioName string `json:"studio_name" validate:"required"`
	}

	var body StudioRequest
	err := c.BindJSON(&body)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	var existingStudio models.Studio

	err = initializers.DB.Where("user_id = ?", userID).First(&existingStudio).Error
	fmt.Print("user id is", existingStudio.UserID)
	if err == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "studio already exists"})
		return
	}
	if err != gorm.ErrRecordNotFound {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "message": "failed to check existing studio"})
		return
	}

	randomString, err := generateRandomString(8)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "message": "failed to generate unique studio name"})
		return
	}

	studioName := fmt.Sprintf("%s-%s", body.StudioName, randomString)

	studio := models.Studio{
		UserID:     userID,
		StudioName: studioName,
	}

	err = initializers.DB.Create(&studio).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create studio"})
		return
	}

	type StudioResponse struct {
		ID         uint   `json:"id"`
		UserID     uint   `json:"user_id"`
		StudioName string `json:"studio_name"`
	}

	studioResponse := StudioResponse{
		ID:         studio.ID,
		UserID:     studio.UserID,
		StudioName: studio.StudioName,
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "studio created successfully",
		"studio":  studioResponse,
	})

}

func GetStudio(c *gin.Context) {

	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in context, unauthorized"})
		return
	}

	userID, ok := userIDInterface.(uint)
	log.Print(userID)
	if !ok {
		if userIDFloat, okFloat := userIDInterface.(float64); okFloat {
			userID = uint(userIDFloat)
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User ID in context is of an unexpected type"})
			return
		}
	}
	var studio models.Studio
	err := initializers.DB.Where("user_id=?", userID).First(&studio).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "No studio found for this user"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "message": "Failed to retrieve studio"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"message": "Studio retrieved successfully",
		"studio":  studio,
	})
}

func CreateProject(c *gin.Context) {
	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in context, unauthorized"})
		return
	}

	userID, ok := userIDInterface.(uint)
	if !ok {
		if userIDFloat, okFloat := userIDInterface.(float64); okFloat {
			userID = uint(userIDFloat)
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User ID in context is of an unexpected type"})
			return
		}
	}

	var existingStudio models.Studio
	if err := initializers.DB.Where("user_id = ?", userID).First(&existingStudio).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "No studio found for this user. Create a studio first."})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve studio", "details": err.Error()})
		return
	}

	project := models.Project{
		StudioID: existingStudio.ID,
		Title:    "untitled",
	}

	err := initializers.DB.Create(&project).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create project"})
		return
	}

	type ProjectResponse struct {
		ID    uint   `json:"id"`
		Title string `json:"title"`
	}

	projectResponse := ProjectResponse{
		ID:    project.ID,
		Title: project.Title,
	}

	c.JSON(200, gin.H{
		"message": "project created successfully",
		"project": projectResponse,
	})
}

func GetProject(c *gin.Context) {

	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in context, unauthorized"})
		return
	}

	userID, ok := userIDInterface.(uint)
	log.Print(userID)
	if !ok {
		if userIDFloat, okFloat := userIDInterface.(float64); okFloat {
			userID = uint(userIDFloat)
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User ID in context is of an unexpected type"})
			return
		}
	}
	var studio models.Studio
	if err := initializers.DB.Where("user_id = ?", userID).First(&studio).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "No studio found for this user"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve studio", "details": err.Error()})
		return
	}

	var projects []models.Project
	if err := initializers.DB.Where("studio_id = ?", studio.ID).Find(&projects).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve projects", "details": err.Error()})
		return
	}

	// Define response struct
	type ProjectResponse struct {
		ID        uint      `json:"id"`
		Title     string    `json:"title"`
		CreatedAt time.Time `json:"created_at"`
	}

	// Prepare response
	var projectResponses []ProjectResponse
	for _, project := range projects {
		projectResponses = append(projectResponses, ProjectResponse{
			ID:        project.ID,
			Title:     project.Title,
			CreatedAt: project.CreatedAt,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"message":  "Projects retrieved successfully",
		"projects": projectResponses,
	})
}

func RemoveProject(c *gin.Context) {
	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in context, unauthorized"})
		return
	}

	userID, ok := userIDInterface.(uint)
	log.Print(userID)
	if !ok {
		if userIDFloat, okFloat := userIDInterface.(float64); okFloat {
			userID = uint(userIDFloat)
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User ID in context is of an unexpected type"})
			return
		}
	}

	projectIdStr := c.Param("projectId")

	if projectIdStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Project ID not provided"})
		return
	}

	projectId, err := strconv.ParseUint(projectIdStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid project ID"})
	}
	var project models.Project
	err = initializers.DB.
		Joins("JOIN studios ON studios.id = projects.studio_id").
		Where("projects.id = ? AND studios.user_id = ?", projectId, userID).
		First(&project).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found or not owned by user"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "message": "Failed to retrieve project"})
		return
	}

	err = initializers.DB.Delete(&project).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "project is not available"})
	}

	c.JSON(200, gin.H{"message": "project is deleted"})

}
func RenameProject(c *gin.Context) {
	// Retrieve and validate userID from context
	userIDInterface, exists := c.Get("userID")
	if !exists {
		log.Println("User ID not found in context")
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in context, unauthorized"})
		return
	}

	userID, ok := userIDInterface.(uint)
	if !ok {
		if userIDFloat, okFloat := userIDInterface.(float64); okFloat {
			userID = uint(userIDFloat)
		} else {
			log.Printf("Invalid userID type: %T", userIDInterface)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User ID in context is of an unexpected type"})
			return
		}
	}
	log.Printf("User ID: %d", userID)

	// Get projectId from URL parameter
	projectIdStr := c.Param("projectId")
	if projectIdStr == "" {
		log.Println("Project ID not provided")
		c.JSON(http.StatusBadRequest, gin.H{"error": "Project ID not provided"})
		return
	}

	projectId, err := strconv.ParseUint(projectIdStr, 10, 32)
	if err != nil {
		log.Printf("Invalid project ID: %s, error: %v", projectIdStr, err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid project ID format"})
		return
	}

	// Find the project, ensuring it belongs to the user's studio (allow soft-deleted)
	var project models.Project
	err = initializers.DB.
		Joins("JOIN studios ON studios.id = projects.studio_id").
		Where("projects.id = ? AND studios.user_id = ?", projectId, userID).
		First(&project).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			log.Printf("Project %d not found or not owned by user %d", projectId, userID)
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found or not owned by user"})
			return
		}
		log.Printf("Failed to retrieve project %d: %v", projectId, err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve project", "details": err.Error()})
		return
	}

	// Bind and validate JSON payload
	type ProjectTitleType struct {
		Title string `json:"title" validate:"required,min=1,max=255"`
	}
	var projectTitle ProjectTitleType
	if err := c.BindJSON(&projectTitle); err != nil {
		log.Printf("Invalid JSON payload: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON payload", "details": err.Error()})
		return
	}

	// Validate title
	if len(strings.TrimSpace(projectTitle.Title)) == 0 {
		log.Println("Project title cannot be empty")
		c.JSON(http.StatusBadRequest, gin.H{"error": "Project title cannot be empty"})
		return
	}
	if len(projectTitle.Title) > 30 {
		log.Println("Project title exceeds maximum length of 30 characters")
		c.JSON(http.StatusBadRequest, gin.H{"error": "Project title exceeds maximum length of 255 characters"})
		return
	}

	// Update the project title
	result := initializers.DB.Model(&project).Update("title", projectTitle.Title)
	if result.Error != nil {
		log.Printf("Failed to rename project %d: %v", projectId, result.Error)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to rename project", "details": result.Error.Error()})
		return
	}
	if result.RowsAffected == 0 {
		log.Printf("No rows affected when renaming project %d", projectId)
		c.JSON(http.StatusNotFound, gin.H{"error": "Project not found or no changes made"})
		return
	}

	// Define response struct
	type ProjectResponse struct {
		ID    uint   `json:"id"`
		Title string `json:"title"`
	}

	// Prepare response
	projectResponse := ProjectResponse{
		ID:    project.ID,
		Title: projectTitle.Title,
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Project renamed successfully",
		"project": projectResponse,
	})
}

func PermanentlyRemoveProject(c *gin.Context) {
	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in context, unauthorized"})
		return
	}

	userID, ok := userIDInterface.(uint)
	log.Print(userID)
	if !ok {
		if userIDFloat, okFloat := userIDInterface.(float64); okFloat {
			userID = uint(userIDFloat)
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User ID in context is of an unexpected type"})
			return
		}
	}

	projectIdStr := c.Param("projectId")

	if projectIdStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Project ID not provided"})
		return
	}

	projectId, err := strconv.ParseUint(projectIdStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid project ID"})
	}
	var project models.Project
	err = initializers.DB.
		Joins("JOIN studios ON studios.id = projects.studio_id").Unscoped().
		Where("projects.id = ? AND studios.user_id = ?", projectId, userID).
		First(&project).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found or not owned by user"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "message": "Failed to retrieve project"})
		return
	}

	err = initializers.DB.Unscoped().Delete(&project).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "project is not available"})
	}

	c.JSON(200, gin.H{"message": "project is deleted permanently"})

}

func RestoreProject(c *gin.Context) {
	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in context, unauthorized"})
		return
	}

	userID, ok := userIDInterface.(uint)
	log.Print(userID)
	if !ok {
		if userIDFloat, okFloat := userIDInterface.(float64); okFloat {
			userID = uint(userIDFloat)
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User ID in context is of an unexpected type"})
			return
		}
	}

	projectIdStr := c.Param("projectId")

	if projectIdStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Project ID not provided"})
		return
	}

	projectId, err := strconv.ParseUint(projectIdStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid project ID"})
	}
	var project models.Project
	err = initializers.DB.
		Joins("JOIN studios ON studios.id = projects.studio_id").Unscoped().
		Where("projects.id = ? AND studios.user_id = ? AND projects.deleted_at IS NOT NULL", projectId, userID).
		First(&project).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found or not owned by user"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error(), "message": "Failed to retrieve project"})
		return
	}

	err = initializers.DB.Unscoped().Model(&project).Update("deleted_at", nil).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "project is not available"})
	}

	c.JSON(200, gin.H{"message": "project is restored successfully"})

}

func GetRemovedProject(c *gin.Context) {

	userIDInterface, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found in context, unauthorized"})
		return
	}

	userID, ok := userIDInterface.(uint)
	log.Print(userID)
	if !ok {
		if userIDFloat, okFloat := userIDInterface.(float64); okFloat {
			userID = uint(userIDFloat)
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "User ID in context is of an unexpected type"})
			return
		}
	}
	var studio models.Studio
	if err := initializers.DB.Where("user_id = ?", userID).First(&studio).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "No studio found for this user"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve studio", "details": err.Error()})
		return
	}

	var projects []models.Project
	if err := initializers.DB.Unscoped().Where("studio_id = ? AND deleted_at IS NOT NULL", studio.ID).Find(&projects).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve projects", "details": err.Error()})
		return
	}

	// Define response struct
	type ProjectResponse struct {
		ID        uint           `json:"id"`
		Title     string         `json:"title"`
		DeletedAt gorm.DeletedAt `json:deleted_at`
	}

	// Prepare response
	var projectResponses []ProjectResponse
	for _, project := range projects {
		projectResponses = append(projectResponses, ProjectResponse{
			ID:        project.ID,
			Title:     project.Title,
			DeletedAt: project.DeletedAt,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"message":  "deleted Projects retrieved successfully",
		"projects": projectResponses,
	})
}
