<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class QuizAttempt extends Model {
    public $timestamps  = false;
    protected $fillable = ['student_id','quiz_id','score','total_questions','percentage','passed','answers','time_taken_seconds'];
    protected $casts    = ['passed'=>'boolean','answers'=>'array'];
    public function student() { return $this->belongsTo(User::class,'student_id'); }
    public function quiz()    { return $this->belongsTo(Quiz::class); }
}