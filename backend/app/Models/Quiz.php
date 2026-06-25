<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Quiz extends Model {
    protected $fillable = ['lesson_id','course_id','title','pass_percentage','time_limit_minutes'];
    public function lesson()    { return $this->belongsTo(Lesson::class); }
    public function questions() { return $this->hasMany(QuizQuestion::class)->orderBy('sort_order'); }
    public function attempts()  { return $this->hasMany(QuizAttempt::class); }
}