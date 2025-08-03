package initializers

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

var SecretKey string

func LoadEnvVariables() {
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}
	SecretKey = os.Getenv("SECRET_KEY")
	if SecretKey == "" {
		log.Fatal("SECRET_KEY not set in .env file")
	}
	// Load other env vars like DB, GOOGLE_CLIENT_ID, etc.
	log.Printf("Loaded SECRET_KEY: %s", SecretKey) // Log to confirm
}
