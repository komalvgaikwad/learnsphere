<?php
namespace App\Http\Controllers\Api;
use App\Models\{Lesson, LessonProgress, Enrollment, Section, Course, Notification};
use Illuminate\Http\Request;

class LessonController extends BaseController {
    public function markComplete(Request $request, int $id) {
        $user   = $request->user();
        $lesson = Lesson::with("section")->findOrFail($id);
        $courseId = $lesson->section->course_id;
        // Check enrollment
        $enrollment = Enrollment::where("student_id",$user->id)->where("course_id",$courseId)->firstOrFail();
        // Upsert progress
        $progress = LessonProgress::firstOrCreate(["student_id"=>$user->id,"lesson_id"=>$id],["course_id"=>$courseId]);
        $alreadyDone = $progress->completed;
        $progress->update(["completed"=>true,"completed_at"=>now()]);
        // Recalculate course progress
        $totalLessons   = Lesson::whereHas("section",fn($q)=>$q->where("course_id",$courseId))->count();
        $completedCount = LessonProgress::where("student_id",$user->id)->where("course_id",$courseId)->where("completed",true)->count();
        $percent = $totalLessons > 0 ? round(($completedCount / $totalLessons) * 100) : 0;
        $enrollment->update(["progress_percent"=>$percent,"last_lesson_id"=>$id]);
        // Certificate on 100%
        if ($percent >= 100 && !$enrollment->certificate_issued) {
            $certNum = "LS-" . date("Y") . "-" . strtoupper(substr(md5($user->id.$courseId),0,8));
            $enrollment->update(["completed_at"=>now(),"certificate_issued"=>true,"certificate_number"=>$certNum]);
            $course = Course::find($courseId);
            Notification::create(["user_id"=>$user->id,"type"=>"certificate","title"=>"Certificate Earned!","body"=>"Congratulations! You completed {$course->title}. Download your certificate!","data"=>["course_id"=>$courseId,"cert"=>$certNum]]);
            $this->sendNotification($user->id,"certificate","Certificate Earned!","You completed {$course->title}! Certificate: {$certNum}",["email"=>$user->email,"course_title"=>$course->title,"cert_number"=>$certNum]);
        }
        return $this->ok(["progress_percent"=>$percent,"completed_lessons"=>$completedCount,"total_lessons"=>$totalLessons]);
    }

    public function courseProgress(Request $request, int $id) {
        $completed = LessonProgress::where("student_id",$request->user()->id)->where("course_id",$id)->where("completed",true)->pluck("lesson_id");
        return $this->ok(["completed_lesson_ids"=>$completed]);
    }

    public function store(Request $request, int $sectionId) {
        $section = Section::findOrFail($sectionId);
        $data = $request->validate(["title"=>"required|string","type"=>"in:video,text,quiz","content"=>"nullable|string","video_url"=>"nullable|url","duration_minutes"=>"integer|min:0","sort_order"=>"integer","is_preview"=>"boolean"]);
        $data["section_id"] = $sectionId;
        $lesson = Lesson::create($data);
        Course::where("id",$section->course_id)->increment("total_lessons");
        return $this->ok($lesson,"Lesson created",201);
    }

    public function update(Request $request, int $sectionId, int $id) {
        $lesson = Lesson::findOrFail($id);
        $lesson->update($request->validate(["title"=>"sometimes|string","type"=>"in:video,text,quiz","content"=>"nullable|string","video_url"=>"nullable|url","duration_minutes"=>"integer","sort_order"=>"integer","is_preview"=>"boolean"]));
        return $this->ok($lesson,"Lesson updated");
    }

    public function destroy(Request $request, int $sectionId, int $id) {
        $lesson = Lesson::findOrFail($id);
        $courseId = $lesson->section->course_id;
        $lesson->delete();
        Course::where("id",$courseId)->decrement("total_lessons");
        return $this->ok(null,"Lesson deleted");
    }
}
