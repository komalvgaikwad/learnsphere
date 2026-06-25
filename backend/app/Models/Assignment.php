<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Assignment extends Model {
    protected $fillable = ['course_id','section_id','title','description','instructions','due_days','max_score'];
    public function course()      { return $this->belongsTo(Course::class); }
    public function submissions() { return $this->hasMany(AssignmentSubmission::class); }
}