<?php
namespace App\Http\Controllers\Api;
use App\Models\Enrollment;
use Illuminate\Http\Request;

class CertificateController extends BaseController {
    public function index(Request $request) {
        $certs = Enrollment::with("course:id,title,slug,thumbnail")->where("student_id",$request->user()->id)->where("certificate_issued",true)->get();
        return $this->ok($certs);
    }
    public function download(Request $request, int $id) {
        $enrollment = Enrollment::with(["course","student"])->where("id",$id)->where("student_id",$request->user()->id)->where("certificate_issued",true)->firstOrFail();
        $data = ["student"=>$enrollment->student->name,"course"=>$enrollment->course->title,"date"=>$enrollment->completed_at->format("d F Y"),"cert_number"=>$enrollment->certificate_number,"instructor"=>\App\Models\User::find($enrollment->course->instructor_id)?->name];
        return response()->json(["status"=>true,"data"=>$data,"message"=>"Certificate data"]);
    }
}
