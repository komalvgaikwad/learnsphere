<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class QuizQuestion extends Model {
    public $timestamps  = false;
    protected $fillable = ['quiz_id','question','option_a','option_b','option_c','option_d','correct_option','explanation','sort_order'];
}