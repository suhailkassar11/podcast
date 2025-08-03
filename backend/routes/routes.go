package routes

import (
	"github.com/gin-gonic/gin"
	"github.com/suhailkassar11/image_processing_system/controllers"
	"github.com/suhailkassar11/image_processing_system/middleware" // Import the middleware package
)

func SetupUserRoutes(r *gin.Engine) {
	// Public routes
	r.POST("/signup", controllers.CreateUser)
	r.POST("/login", controllers.LoginUser)
	r.GET("/auth/google/login", controllers.GoogleLogin)
	r.GET("/auth/google/callback", controllers.GoogleCallback)
	r.POST("/logout", controllers.LogoutUser)
	r.GET("/api/auth/me", middleware.RequireAuth(), controllers.GetMe)

	r.POST("/studio/create", middleware.RequireAuth(), controllers.CreateStudio)
	r.POST("/project/create", middleware.RequireAuth(), controllers.CreateProject)
	r.DELETE("/project/remove/:projectId", middleware.RequireAuth(), controllers.RemoveProject)
	r.DELETE("/project/removePermanently/:projectId", middleware.RequireAuth(), controllers.PermanentlyRemoveProject)
	r.PUT("/project/restore/:projectId", middleware.RequireAuth(), controllers.RestoreProject)
	r.PUT("/project/rename/:projectId", middleware.RequireAuth(), controllers.RenameProject)
	r.GET("/projects", middleware.RequireAuth(), controllers.GetProject)
	r.GET("/projects/removedProjects", middleware.RequireAuth(), controllers.GetRemovedProject)
	r.GET("/myStudio", middleware.RequireAuth(), controllers.GetStudio)
	r.POST("/session/create/:projectId", middleware.RequireAuth(), controllers.CreateSession)
	r.GET("/signaling", middleware.RequireAuth(), controllers.Signaling)
}
