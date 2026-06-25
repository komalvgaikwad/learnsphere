<?php
namespace App\Http\Controllers\Api;
use App\Models\{Enrollment, Course, User, LessonProgress};
use Illuminate\Http\Request;

class DashboardController extends BaseController {
    public function index(Request $request) {
        $user = $request->user();
        if ($user->role === "instructor") return $this->instructorDashboard($request);
        if ($user->role === "admin")      return redirect("/api/admin/dashboard");
        // Student dashboard
        $enrollments   = Enrollment::with(["course.instructor:id,name","course.category"])->where("student_id",$user->id)->latest()->get();
        $inProgress    = $enrollments->where("completed_at",null)->where("progress_percent",">",0);
        $completed     = $enrollments->where("completed_at","!=",null);
        $notifications = $user->notifications()->latest()->take(5)->get();
        return $this->ok(["enrollments"=>$enrollments,"in_progress"=>$inProgress->values(),"completed"=>$completed->values(),"total_enrolled"=>$enrollments->count(),"total_completed"=>$completed->count(),"notifications"=>$notifications]);
    }

    public function instructorDashboard(Request $request) {
        $user    = $request->user();
        $courses = Course::with("enrollments")->where("instructor_id",$user->id)->get();
        $totalStudents = $courses->sum(fn($c) => $c->enrollments->count());
        $totalRevenue  = $courses->sum(fn($c) => $c->enrollments->count() * $c->price);
        $recent = Enrollment::with(["student:id,name,avatar","course:id,title"])->whereIn("course_id",$courses->pluck("id"))->latest()->take(10)->get();
        $monthlyStats = Enrollment::selectRaw("DATE_FORMAT(enrolled_at,\'%b\') as month, DATE_FORMAT(enrolled_at,\'%Y-%m\') as sort_key, COUNT(*) as count")->whereIn("course_id",$courses->pluck("id"))->where("enrolled_at",">=",now()->subMonths(6))->groupBy("month","sort_key")->orderBy("sort_key")->get();
        return $this->ok(["courses"=>$courses,"total_courses"=>$courses->count(),"total_students"=>$totalStudents,"total_revenue"=>$totalRevenue,"published"=>$courses->where("is_published",true)->count(),"recent_enrollments"=>$recent,"monthly_stats"=>$monthlyStats]);
    }

    public function myStudents(Request $request) {
        $courseIds = Course::where("instructor_id",$request->user()->id)->pluck("id");
        $students  = Enrollment::with(["student:id,name,email,avatar","course:id,title"])->whereIn("course_id",$courseIds)->latest()->paginate(20);
        return $this->paginated($students);
    }
}
