<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Discussion extends Model {
    protected $fillable = ['course_id','lesson_id','user_id','parent_id','title','body','is_pinned'];
    protected $casts    = ['is_pinned'=>'boolean'];
    public function user()    { return $this->belongsTo(User::class); }
    public function course()  { return $this->belongsTo(Course::class); }
    public function replies() { return $this->hasMany(Discussion::class,'parent_id')->with('user')->latest(); }
}