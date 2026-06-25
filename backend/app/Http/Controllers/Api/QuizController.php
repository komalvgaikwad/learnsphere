<?php
namespace App\Http\Controllers\Api;
use App\Models\{Quiz, QuizQuestion, QuizAttempt};
use Illuminate\Http\Request;

class QuizController extends BaseController {
    public function show(int $id) {
        $quiz = Quiz::with("questions")->findOrFail($id);
        // Hide correct answers for students
        $quiz->questions->each(fn($q) => $q->makeHidden("correct_option","explanation"));
        return $this->ok($quiz);
    }

    public function attempt(Request $request, int $id) {
        $quiz    = Quiz::with("questions")->findOrFail($id);
        $answers = $request->validate(["answers"=>"required|array","time_taken"=>"integer"])["answers"];
        $score   = 0;
        $results = [];
        foreach ($quiz->questions as $q) {
            $given   = strtoupper($answers[$q->id] ?? "");
            $correct = $given === $q->correct_option;
            if ($correct) $score++;
            $results[$q->id] = ["given"=>$given,"correct"=>$q->correct_option,"is_correct"=>$correct,"explanation"=>$q->explanation];
        }
        $total   = $quiz->questions->count();
        $percent = $total > 0 ? round(($score/$total)*100,2) : 0;
        $passed  = $percent >= $quiz->pass_percentage;
        $attempt = QuizAttempt::create(["student_id"=>$request->user()->id,"quiz_id"=>$id,"score"=>$score,"total_questions"=>$total,"percentage"=>$percent,"passed"=>$passed,"answers"=>$results,"time_taken_seconds"=>$request->time_taken??0]);
        return $this->ok(["attempt"=>$attempt,"results"=>$results,"score"=>$score,"total"=>$total,"percentage"=>$percent,"passed"=>$passed]);
    }

    public function myAttempts(Request $request, int $id) {
        $attempts = QuizAttempt::where("student_id",$request->user()->id)->where("quiz_id",$id)->latest("created_at")->get();
        return $this->ok($attempts);
    }

    public function store(Request $request, int $lessonId) {
        $data = $request->validate(["title"=>"required|string","pass_percentage"=>"integer|min:0|max:100","time_limit_minutes"=>"integer|min:0","questions"=>"required|array|min:1","questions.*.question"=>"required|string","questions.*.option_a"=>"required|string","questions.*.option_b"=>"required|string","questions.*.option_c"=>"required|string","questions.*.option_d"=>"required|string","questions.*.correct_option"=>"required|in:A,B,C,D","questions.*.explanation"=>"nullable|string"]);
        $lesson = \App\Models\Lesson::findOrFail($lessonId);
        $quiz   = Quiz::create(["lesson_id"=>$lessonId,"course_id"=>$lesson->section->course_id,"title"=>$data["title"],"pass_percentage"=>$data["pass_percentage"]??70,"time_limit_minutes"=>$data["time_limit_minutes"]??0]);
        foreach ($data["questions"] as $i => $q) { QuizQuestion::create(array_merge($q,["quiz_id"=>$quiz->id,"sort_order"=>$i+1])); }
        return $this->ok($quiz->load("questions"),"Quiz created",201);
    }

    public function update(Request $request, int $id) {
        $quiz = Quiz::findOrFail($id);
        $quiz->update($request->only(["title","pass_percentage","time_limit_minutes"]));
        if ($request->has("questions")) {
            QuizQuestion::where("quiz_id",$id)->delete();
            foreach ($request->questions as $i => $q) { QuizQuestion::create(array_merge($q,["quiz_id"=>$id,"sort_order"=>$i+1])); }
        }
        return $this->ok($quiz->load("questions"),"Quiz updated");
    }
}
