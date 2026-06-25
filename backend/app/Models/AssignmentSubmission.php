<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class AssignmentSubmission extends Model {
    public $timestamps  = false;
    protected $fillable = ['assignment_id','student_id','submission_text','file_url','score','feedback','status','submitted_at','graded_at'];
    protected $casts    = ['submitted_at'=>'datetime','graded_at'=>'datetime'];
    public function student()    { return $this->belongsTo(User::class,'student_id'); }
    public function assignment() { return $this->belongsTo(Assignment::class); }
}