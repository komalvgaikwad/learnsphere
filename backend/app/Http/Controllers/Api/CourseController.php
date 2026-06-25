<?php
namespace App\Http\Controllers\Api;
use App\Models\{Course, Category};
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CourseController extends BaseController {
    public function index(Request $request) {
        $q = Course::with(['instructor:id,name,avatar','category:id,name,slug'])
            ->where('is_published', true);
        if ($s = $request->search)       $q->where('title','like',"%$s%");
        if ($c = $request->category_id)  $q->where('category_id', $c);
        if ($l = $request->level)        $q->where('level', $l);
        if ($request->free === 'true')   $q->where('is_free', true);
        $sort = $request->sort ?? 'popular';
        match($sort) {
            'newest'  => $q->latest(),
            'rating'  => $q->orderByDesc('avg_rating'),
            default   => $q->orderByDesc('total_students'),
        };
        return $this->paginated($q->paginate(12));
    }

    public function show(string $slug) {
        $course = Course::with(['instructor:id,name,avatar,bio','category','sections.lessons' => function($q){ $q->select('id','section_id','title','type','duration_minutes','sort_order','is_preview'); },'reviews.student:id,name,avatar'])->where('slug',$slug)->firstOrFail();
        $course->total_reviews = $course->reviews->count();
        return $this->ok($course);
    }

    public function categories() { return $this->ok(Category::withCount('courses')->get()); }

    public function store(Request $request) {
        $data = $request->validate(['title'=>'required|string|max:255','description'=>'nullable|string','short_description'=>'nullable|string','category_id'=>'nullable|integer','level'=>'in:beginner,intermediate,advanced','price'=>'numeric|min:0','is_free'=>'boolean','requirements'=>'nullable|array','what_you_learn'=>'nullable|array']);
        $data['instructor_id'] = $request->user()->id;
        $data['slug'] = Str::slug($data['title']) . '-' . Str::random(4);
        $course = Course::create($data);
        return $this->ok($course, 'Course created', 201);
    }

    public function update(Request $request, int $id) {
        $course = Course::where('id',$id)->where('instructor_id',$request->user()->id)->firstOrFail();
        $data = $request->validate(['title'=>'sometimes|string','description'=>'nullable|string','short_description'=>'nullable|string','category_id'=>'nullable|integer','level'=>'in:beginner,intermediate,advanced','price'=>'numeric|min:0','is_free'=>'boolean','requirements'=>'nullable|array','what_you_learn'=>'nullable|array']);
        $course->update($data);
        return $this->ok($course, 'Course updated');
    }

    public function destroy(Request $request, int $id) {
        $course = Course::where('id',$id)->where('instructor_id',$request->user()->id)->firstOrFail();
        $course->delete();
        return $this->ok(null, 'Course deleted');
    }

    public function publish(Request $request, int $id) {
        $course = Course::where('id',$id)->where('instructor_id',$request->user()->id)->firstOrFail();
        $course->update(['is_published' => !$course->is_published]);
        return $this->ok($course, $course->is_published ? 'Course published' : 'Course unpublished');
    }
}
