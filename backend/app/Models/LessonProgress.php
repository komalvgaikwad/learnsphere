<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class LessonProgress extends Model {
    protected $table    = 'lesson_progress';
    protected $fillable = ['student_id','lesson_id','course_id','completed','watch_seconds','completed_at'];
    protected $casts    = ['completed'=>'boolean','completed_at'=>'datetime'];
}