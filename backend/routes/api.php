<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\LessonController;
use App\Http\Controllers\Api\EnrollmentController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\AssignmentController;
use App\Http\Controllers\Api\DiscussionController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\CertificateController;
use App\Http\Controllers\Api\NotificationController;

// ── Public routes ───────────────────────────────────────────────────────────
Route::post('auth/register', [AuthController::class, 'register']);
Route::post('auth/login',    [AuthController::class, 'login']);

// Public course browsing
Route::get('courses',             [CourseController::class, 'index']);
Route::get('courses/{slug}',      [CourseController::class, 'show']);
Route::get('courses/{id}/reviews',[ReviewController::class, 'index']);
Route::get('categories',          [CourseController::class, 'categories']);

// ── Authenticated routes ────────────────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me',      [AuthController::class, 'me']);
    Route::put('auth/profile', [AuthController::class, 'updateProfile']);

    // Dashboard
    Route::get('dashboard', [DashboardController::class, 'index']);

    // Notifications
    Route::get('notifications',          [NotificationController::class, 'index']);
    Route::put('notifications/{id}/read',[NotificationController::class, 'markRead']);
    Route::put('notifications/read-all', [NotificationController::class, 'readAll']);

    // ── Enrollments ─────────────────────────────────────────────────────
    Route::post('courses/{id}/enroll',    [EnrollmentController::class, 'enroll']);
    Route::get('enrollments',             [EnrollmentController::class, 'myEnrollments']);
    Route::get('enrollments/{courseId}',  [EnrollmentController::class, 'show']);

    // ── Lesson progress ─────────────────────────────────────────────────
    Route::post('lessons/{id}/complete',  [LessonController::class, 'markComplete']);
    Route::get('courses/{id}/progress',   [LessonController::class, 'courseProgress']);

    // ── Quiz ────────────────────────────────────────────────────────────
    Route::get('quizzes/{id}',            [QuizController::class, 'show']);
    Route::post('quizzes/{id}/attempt',   [QuizController::class, 'attempt']);
    Route::get('quizzes/{id}/attempts',   [QuizController::class, 'myAttempts']);

    // ── Assignments ─────────────────────────────────────────────────────
    Route::get('courses/{id}/assignments',[AssignmentController::class, 'index']);
    Route::post('assignments/{id}/submit',[AssignmentController::class, 'submit']);
    Route::get('assignments/{id}/my-submission', [AssignmentController::class, 'mySubmission']);

    // ── Discussions ─────────────────────────────────────────────────────
    Route::get('courses/{id}/discussions',    [DiscussionController::class, 'index']);
    Route::post('courses/{id}/discussions',   [DiscussionController::class, 'store']);
    Route::post('discussions/{id}/reply',     [DiscussionController::class, 'reply']);
    Route::delete('discussions/{id}',         [DiscussionController::class, 'destroy']);

    // ── Reviews ─────────────────────────────────────────────────────────
    Route::post('courses/{id}/reviews',   [ReviewController::class, 'store']);

    // ── Certificates ─────────────────────────────────────────────────────
    Route::get('certificates',            [CertificateController::class, 'index']);
    Route::get('certificates/{id}/download', [CertificateController::class, 'download']);

    // ── Instructor routes ────────────────────────────────────────────────
    Route::middleware('role:instructor,admin')->group(function () {
        Route::apiResource('instructor/courses', CourseController::class)
             ->except(['index', 'show'])
             ->names('instructor.courses');

        Route::post('instructor/courses/{id}/publish',  [CourseController::class, 'publish']);
        Route::apiResource('instructor/courses/{courseId}/sections', \App\Http\Controllers\Api\SectionController::class);
        Route::apiResource('instructor/sections/{sectionId}/lessons', \App\Http\Controllers\Api\LessonController::class)->except(['index']);
        Route::post('instructor/lessons/{id}/quiz',     [QuizController::class, 'store']);
        Route::put('instructor/quizzes/{id}',           [QuizController::class, 'update']);
        Route::apiResource('instructor/courses/{id}/assignments', AssignmentController::class)->except(['index']);
        Route::put('instructor/submissions/{id}/grade', [AssignmentController::class, 'grade']);
        Route::get('instructor/dashboard',              [DashboardController::class, 'instructorDashboard']);
        Route::get('instructor/students',               [DashboardController::class, 'myStudents']);
    });

    // ── Admin routes ─────────────────────────────────────────────────────
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('dashboard',              [AdminController::class, 'dashboard']);
        Route::get('users',                  [AdminController::class, 'users']);
        Route::put('users/{id}',             [AdminController::class, 'updateUser']);
        Route::delete('users/{id}',          [AdminController::class, 'deleteUser']);
        Route::get('courses',                [AdminController::class, 'courses']);
        Route::put('courses/{id}/toggle',    [AdminController::class, 'toggleCourse']);
        Route::delete('courses/{id}',        [AdminController::class, 'deleteCourse']);
        Route::get('enrollments',            [AdminController::class, 'enrollments']);
        Route::get('stats',                  [AdminController::class, 'stats']);
    });
});
