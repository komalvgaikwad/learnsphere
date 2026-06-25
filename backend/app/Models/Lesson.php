<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Lesson extends Model {
    protected $fillable = ['section_id','title','type','content','video_url','duration_minutes','sort_order','is_preview'];
    protected $casts    = ['is_preview'=>'boolean'];
    public function section()  { return $this->belongsTo(Section::class); }
    public function quiz()     { return $this->hasOne(Quiz::class); }
    public function progress() { return $this->hasMany(LessonProgress::class); }
}