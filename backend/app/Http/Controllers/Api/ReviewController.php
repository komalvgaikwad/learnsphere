<?php
namespace App\Http\Controllers\Api;
use App\Models\{Review, Course};
use Illuminate\Http\Request;

class ReviewController extends BaseController {
    public function index(int $id) {
        $reviews = Review::with("student:id,name,avatar")->where("course_id",$id)->latest()->paginate(10);
        return $this->paginated($reviews);
    }

    public function store(Request $request, int $id) {
        $data = $request->validate(["rating"=>"required|integer|min:1|max:5","comment"=>"nullable|string"]);
        $review = Review::updateOrCreate(["student_id"=>$request->user()->id,"course_id"=>$id],$data);
        $avg = Review::where("course_id",$id)->avg("rating");
        Course::where("id",$id)->update(["avg_rating"=>round($avg,2)]);
        return $this->ok($review,"Review saved");
    }
}
