package main

import (
	"fmt"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/suhailkassar11/image_processing_system/initializers"
	"github.com/suhailkassar11/image_processing_system/routes"
)

func init() {
	// Load .env file
	initializers.LoadEnvVariables()
	initializers.ConnectDb()
	// initializers.ConnectCloudinary()
}

// CORS middleware to allow requests from the frontend
func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Allow the frontend origin (e.g., Vite default port 5173)
		c.Writer.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		// Allow common HTTP methods
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		// Allow common headers (e.g., for JSON requests)
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		// Allow credentials (if using cookies or auth tokens)
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		// Handle preflight OPTIONS request
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent) // 204 response for preflight
			return
		}
		c.Next()
	}
}

func main() {
	fmt.Println("welcome to the image")
	r := gin.Default()

	r.Use(corsMiddleware())

	routes.SetupUserRoutes(r)

	host := "localhost"
	port := "8080"
	url := fmt.Sprintf("http://%s:%s", host, port)

	// Print the URL to the terminal
	fmt.Printf("Server is running at %s\n", url)

	// Start the server
	if err := r.Run(":" + port); err != nil {
		fmt.Printf("Failed to start server: %v\n", err)
	}
	// Note: Remove this second r.Run() as it's redundant and will cause an error
	// r.Run()
}
