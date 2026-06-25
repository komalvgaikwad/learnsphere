<?php
namespace App\Http\Controllers\Api;
use App\Models\{Discussion, Enrollment};
use Illuminate\Http\Request;

class DiscussionController extends BaseController {
    public function index(Request $request, int $id) {
        $discussions = Discussion::with(["user:id,name,avatar,role","replies.user:id,name,avatar,role"])->where("course_id",$id)->whereNull("parent_id")->orderByDesc("is_pinned")->latest()->paginate(20);
        return $this->paginated($discussions);
    }

    public function store(Request $request, int $id) {
        $data = $request->validate(["title"=>"nullable|string","body"=>"required|string","lesson_id"=>"nullable|integer"]);
        $discussion = Discussion::create(array_merge($data,["course_id"=>$id,"user_id"=>$request->user()->id]));
        return $this->ok($discussion->load("user:id,name,avatar,role"),"Posted",201);
    }

    public function reply(Request $request, int $id) {
        $parent = Discussion::findOrFail($id);
        $data = $request->validate(["body"=>"required|string"]);
        $reply = Discussion::create(["course_id"=>$parent->course_id,"user_id"=>$request->user()->id,"parent_id"=>$id,"body"=>$data["body"]]);
        return $this->ok($reply->load("user:id,name,avatar,role"),"Reply posted",201);
    }

    public function destroy(Request $request, int $id) {
        $discussion = Discussion::findOrFail($id);
        if ($discussion->user_id !== $request->user()->id && $request->user()->role === "student") {
            return $this->fail("Unauthorized",403);
        }
        $discussion->delete();
        return $this->ok(null,"Deleted");
    }
}
