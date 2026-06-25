<?php
namespace App\Http\Controllers\Api;
use App\Models\Section;
use Illuminate\Http\Request;

class SectionController extends BaseController {
    public function index(int $courseId) { return $this->ok(Section::where("course_id",$courseId)->with("lessons")->orderBy("sort_order")->get()); }
    public function store(Request $request, int $courseId) {
        $data = $request->validate(["title"=>"required|string","sort_order"=>"integer"]);
        $data["course_id"] = $courseId;
        return $this->ok(Section::create($data),"Section created",201);
    }
    public function update(Request $request, int $courseId, int $id) {
        $section = Section::findOrFail($id);
        $section->update($request->validate(["title"=>"sometimes|string","sort_order"=>"integer"]));
        return $this->ok($section,"Section updated");
    }
    public function destroy(int $courseId, int $id) { Section::findOrFail($id)->delete(); return $this->ok(null,"Deleted"); }
    public function show(int $courseId, int $id)    { return $this->ok(Section::with("lessons")->findOrFail($id)); }
}
