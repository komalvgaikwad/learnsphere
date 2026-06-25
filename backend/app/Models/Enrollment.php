<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Enrollment extends Model {
    protected $fillable = ['student_id','course_id','progress_percent','last_lesson_id','completed_at','certificate_issued','certificate_number'];
    protected $casts    = ['certificate_issued'=>'boolean','completed_at'=>'datetime'];
    public function student() { return $this->belongsTo(User::class,'student_id'); }
    public function course()  { return $this->belongsTo(Course::class); }
}