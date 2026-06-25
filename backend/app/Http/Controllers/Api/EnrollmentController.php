<?php
namespace App\Http\Controllers\Api;
use App\Models\{Enrollment, Course, Notification};
use Illuminate\Http\Request;

class EnrollmentController extends BaseController {
    public function enroll(Request $request, int $id) {
        $student = $request->user();
        $course  = Course::findOrFail($id);
        if (!$course->is_published) return $this->fail('Course is not available');
        $exists = Enrollment::where('student_id',$student->id)->where('course_id',$id)->first();
        if ($exists) return $this->fail('Already enrolled');
        $enrollment = Enrollment::create(['student_id'=>$student->id,'course_id'=>$id,'progress_percent'=>0]);
        Course::where('id',$id)->increment('total_students');
        // Create in-app notification
        Notification::create(['user_id'=>$student->id,'type'=>'enrollment','title'=>"Enrolled in {$course->title}",'body'=>"You are now enrolled. Start learning today!",'data'=>['course_id'=>$id]]);
        Notification::create(['user_id'=>$course->instructor_id,'type'=>'new_enrollment','title'=>'New Student Enrolled','body'=>"{$student->name} enrolled in {$course->title}",'data'=>['course_id'=>$id,'student_id'=>$student->id]]);
        // Send email via Node notification service
        $this->sendNotification($student->id,'enrollment',"Enrolled in {$course->title}","Hi {$student->name}, welcome to {$course->title}!",['email'=>$student->email,'course_title'=>$course->title]);
        return $this->ok($enrollment, 'Enrolled successfully', 201);
    }

    public function myEnrollments(Request $request) {
        $enrollments = Enrollment::with(['course.instructor:id,name','course.category'])->where('student_id',$request->user()->id)->latest()->get();
        return $this->ok($enrollments);
    }

    public function show(Request $request, int $courseId) {
        $enrollment = Enrollment::with('course.sections.lessons')->where('student_id',$request->user()->id)->where('course_id',$courseId)->firstOrFail();
        return $this->ok($enrollment);
    }
}
