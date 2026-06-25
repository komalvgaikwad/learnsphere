<?php
namespace App\Http\Controllers\Api;
use App\Models\{Assignment, AssignmentSubmission, Enrollment};
use Illuminate\Http\Request;

class AssignmentController extends BaseController {
    public function index(int $id) {
        return $this->ok(Assignment::where("course_id",$id)->get());
    }

    public function store(Request $request, int $courseId) {
        $data = $request->validate(["title"=>"required|string","description"=>"nullable|string","instructions"=>"nullable|string","due_days"=>"integer|min:1","max_score"=>"integer|min:1","section_id"=>"nullable|integer"]);
        $data["course_id"] = $courseId;
        return $this->ok(Assignment::create($data),"Assignment created",201);
    }

    public function update(Request $request, int $courseId, int $id) {
        $assignment = Assignment::findOrFail($id);
        $assignment->update($request->validate(["title"=>"sometimes|string","description"=>"nullable|string","instructions"=>"nullable|string","due_days"=>"integer","max_score"=>"integer"]));
        return $this->ok($assignment,"Assignment updated");
    }

    public function destroy(int $courseId, int $id) {
        Assignment::findOrFail($id)->delete();
        return $this->ok(null,"Assignment deleted");
    }

    public function submit(Request $request, int $id) {
        $data = $request->validate(["submission_text"=>"nullable|string","file_url"=>"nullable|url"]);
        $existing = AssignmentSubmission::where("assignment_id",$id)->where("student_id",$request->user()->id)->first();
        if ($existing) { $existing->update(array_merge($data,["status"=>"submitted","submitted_at"=>now()])); return $this->ok($existing,"Submission updated"); }
        $sub = AssignmentSubmission::create(array_merge($data,["assignment_id"=>$id,"student_id"=>$request->user()->id,"submitted_at"=>now()]));
        return $this->ok($sub,"Assignment submitted",201);
    }

    public function mySubmission(Request $request, int $id) {
        $sub = AssignmentSubmission::where("assignment_id",$id)->where("student_id",$request->user()->id)->first();
        return $this->ok($sub);
    }

    public function grade(Request $request, int $id) {
        $sub = AssignmentSubmission::findOrFail($id);
        $data = $request->validate(["score"=>"required|integer|min:0","feedback"=>"nullable|string"]);
        $sub->update(array_merge($data,["status"=>"graded","graded_at"=>now()]));
        return $this->ok($sub,"Graded successfully");
    }
}
