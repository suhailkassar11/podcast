package models

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	gorm.Model
	Username string `json:"username" gorm:"not null" validate:"required"`
	Email    string `json:"email" gorm:"not null" validate:"required"`
	Password string `json:"password" gorm:"not null" validate:"required"`
	Studio   Studio `json:"studio" gorm:"constraint:OnDelete:CASCADE"` // One-to-one with Studio

}

type UserLogin struct {
	Email    string `json:"email" gorm:"not null" validate:"required"`
	Password string `json:"password" gorm:"not null" validate:"required"`
}

// Studio represents a user's studio
type Studio struct {
	gorm.Model
	UserID     uint      `json:"user_id" gorm:"unique;not null" validate:"required"`
	StudioName string    `json:"studio_name" gorm:"type:varchar(100);not null" validate:"required"`
	Session    Session   `json:"session" gorm:"constraint:OnDelete:CASCADE"`
	Projects   []Project `json:"projects" gorm:"constraint:OnDelete:CASCADE"` // One-to-many with Projects
}

// Project represents a podcast project (e.g., episode)
type Project struct {
	gorm.Model
	StudioID     uint          `json:"studio_id" gorm:"not null" validate:"required"`
	Title        string        `json:"title" gorm:"type:varchar(255);not null" validate:"required"`
	Participants []Participant `json:"participants" gorm:"constraint:OnDelete:CASCADE"` // One-to-many with Participants
	Recordings   []Recording   `json:"recordings" gorm:"constraint:OnDelete:CASCADE"`   // One-to-many with Recordings
	// Sessions     []Session     `json:"sessions" gorm:"constraint:OnDelete:CASCADE"`     // One-to-many with Sessions
}

// Participant represents a host or guest in a project
type Participant struct {
	gorm.Model
	ProjectID uint      `json:"project_id" gorm:"not null" validate:"required"`
	UserID    uint      `json:"user_id" gorm:"not null" validate:"required"`
	Role      string    `json:"role" gorm:"type:varchar(20);not null" validate:"required"` // host or guest
	JoinedAt  time.Time `json:"joined_at" gorm:"default:CURRENT_TIMESTAMP"`
}

// Recording represents a video recording for a participant
type Recording struct {
	gorm.Model
	ProjectID  uint   `json:"project_id" gorm:"not null" validate:"required"`
	UserID     uint   `json:"user_id" gorm:"not null" validate:"required"`
	VideoURL   string `json:"video_url" gorm:"type:varchar(255);not null" validate:"required"`
	FileFormat string `json:"file_format" gorm:"type:varchar(10);default:'webm'" validate:"required"`
	Resolution string `json:"resolution" gorm:"type:varchar(20);default:'1280x720'" validate:"required"`
	Duration   int    `json:"duration"`  // Duration in seconds
	FileSize   int64  `json:"file_size"` // Size in bytes
}

// Session represents a video call instance
type Session struct {
	gorm.Model
	StudioID    uint       `json:"studio_id" gorm:"not null" validate:"required"`
	SessionCode string     `json:"session_code" gorm:"type:varchar(50);unique;not null" validate:"required"`
	StartedAt   *time.Time `json:"started_at"`
	EndedAt     *time.Time `json:"ended_at"`
	// ProjectID   uint       `json:"project_id" gorm:"not null" validate:"required"`
}
