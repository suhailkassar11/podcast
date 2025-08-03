package middleware

import (
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/suhailkassar11/image_processing_system/initializers"
)

func RequireAuth() gin.HandlerFunc {
	return func(c *gin.Context) {
		if initializers.SecretKey == "" {
			log.Println("SECRET_KEY is empty in middleware")
			c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"error": "Server configuration error: SECRET_KEY not set"})
			return
		}
		jwtSecret := []byte(initializers.SecretKey)

		tokenString, err := c.Cookie("auth_token")
		if err != nil || tokenString == "" {
			log.Printf("No auth_token cookie found: %v", err)
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Authorization token not provided in cookie"})
			return
		}
		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
			}
			return jwtSecret, nil
		})

		if err != nil {
			log.Printf("Token parsing failed: %v", err)
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Invalid token: " + err.Error()})
			return
		}

		if claims, ok := token.Claims.(jwt.MapClaims); ok && token.Valid {
			if exp, ok := claims["exp"].(float64); ok {
				if float64(time.Now().Unix()) > exp {
					log.Println("Token is expired")
					c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Token is expired"})
					return
				}
			} else {
				log.Println("Invalid token: exp claim missing or invalid")
				c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Invalid token: exp claim missing or invalid"})
				return
			}

			userIDFloat, ok := claims["id"].(float64)
			if !ok {
				log.Println("Invalid token: id claim missing or invalid type")
				c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Invalid token: id claim missing or invalid type"})
				return
			}

			c.Set("userID", uint(userIDFloat))
			c.Set("userEmail", claims["email"])
			c.Next()
		} else {
			log.Println("Invalid token claims")
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Invalid token claims"})
		}
	}
}
