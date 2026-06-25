<?php
namespace App\Models;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
class User extends Authenticatable {
    use HasApiTokens;
    protected $fillable = ['name','email','password','role','avatar','bio','is_active'];
    protected $hidden   = ['password','remember_token'];
    protected $casts    = ['email_verified_at'=>'datetime','is_active'=>'boolean'];
    public function courses()      { return $this->hasMany(Course::class,'instructor_id'); }
    public function enrollments()  { return $this->hasMany(Enrollment::class,'student_id'); }
    public function reviews()      { return $this->hasMany(Review::class,'student_id'); }
    public function notifications(){ return $this->hasMany(Notification::class); }
}