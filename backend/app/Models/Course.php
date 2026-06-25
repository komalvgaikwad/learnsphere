<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Course extends Model {
    protected $fillable = ['instructor_id','category_id','title','slug','description','short_description','thumbnail','level','price','is_free','is_published','requirements','what_you_learn','duration_hours','total_lessons','total_students','avg_rating'];
    protected $casts    = ['is_free'=>'boolean','is_published'=>'boolean','requirements'=>'array','what_you_learn'=>'array','price'=>'float'];
    public function instructor()  { return $this->belongsTo(User::class,'instructor_id'); }
    public function category()    { return $this->belongsTo(Category::class); }
    public function sections()    { return $this->hasMany(Section::class)->orderBy('sort_order'); }
    public function enrollments() { return $this->hasMany(Enrollment::class); }
    public function reviews()     { return $this->hasMany(Review::class); }
    public function assignments() { return $this->hasMany(Assignment::class); }
    public function quizzes()     { return $this->hasMany(Quiz::class); }
    public function discussions() { return $this->hasMany(Discussion::class); }
}