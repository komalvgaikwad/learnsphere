<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Notification extends Model {
    public $timestamps  = false;
    protected $fillable = ['user_id','type','title','body','is_read','data'];
    protected $casts    = ['is_read'=>'boolean','data'=>'array','created_at'=>'datetime'];
    public function user() { return $this->belongsTo(User::class); }
}