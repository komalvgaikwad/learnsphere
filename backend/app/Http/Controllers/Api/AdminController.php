<?php
namespace App\Http\Controllers\Api;
use App\Models\{User, Course, Enrollment};
use Illuminate\Http\Request;

class AdminController extends BaseController {
    public function dashboard() {
        return $this->ok(["total_users"=>User::count(),"total_courses"=>Course::count(),"total_enrollments"=>Enrollment::count(),"total_students"=>User::where("role","student")->count(),"total_instructors"=>User::where("role","instructor")->count(),"published_courses"=>Course::where("is_published",true)->count(),"recent_users"=>User::latest()->take(5)->get(),"recent_courses"=>Course::with("instructor:id,name")->latest()->take(5)->get()]);
    }
    public function users(Request $request) {
        $q = User::query();
        if ($r = $request->role)   $q->where("role",$r);
        if ($s = $request->search) $q->where(fn($q)=>$q->where("name","like","%$s%")->orWhere("email","like","%$s%"));
        return $this->paginated($q->latest()->paginate(20));
    }
    public function updateUser(Request $request, int $id) {
        $user = User::findOrFail($id);
        $user->update($request->validate(["role"=>"in:admin,instructor,student","is_active"=>"boolean","name"=>"sometimes|string"]));
        return $this->ok($user,"User updated");
    }
    public function deleteUser(int $id) { User::findOrFail($id)->delete(); return $this->ok(null,"Deleted"); }
    public function courses(Request $request) { return $this->paginated(Course::with("instructor:id,name")->latest()->paginate(20)); }
    public function toggleCourse(int $id) { $c=Course::findOrFail($id); $c->update(["is_published"=>!$c->is_published]); return $this->ok($c); }
    public function deleteCourse(int $id) { Course::findOrFail($id)->delete(); return $this->ok(null,"Deleted"); }
    public function enrollments(Request $request) { return $this->paginated(Enrollment::with(["student:id,name","course:id,title"])->latest()->paginate(20)); }
    public function stats() { return $this->ok(["monthly_enrollments"=>Enrollment::selectRaw("DATE_FORMAT(enrolled_at,\'%b %Y\') as month,COUNT(*) as count")->groupBy("month")->orderByRaw("MIN(enrolled_at)")->take(6)->get()]); }
}
