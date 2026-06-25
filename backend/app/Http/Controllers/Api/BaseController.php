<?php
namespace App\Http\Controllers\Api;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;

class BaseController extends Controller {
    protected function ok($data, string $message = 'Success', int $status = 200): JsonResponse {
        return response()->json(['status' => true, 'message' => $message, 'data' => $data], $status);
    }
    protected function fail(string $message, int $status = 400): JsonResponse {
        return response()->json(['status' => false, 'message' => $message], $status);
    }
    protected function paginated($paginator, string $message = 'Success'): JsonResponse {
        return response()->json(['status' => true, 'message' => $message, 'data' => $paginator->items(), 'meta' => ['current_page' => $paginator->currentPage(), 'last_page' => $paginator->lastPage(), 'per_page' => $paginator->perPage(), 'total' => $paginator->total()]]);
    }
    protected function sendNotification(int $userId, string $type, string $title, string $body, array $extra = []): void {
        try {
            $url = config('app.notification_service_url', env('NOTIFICATION_SERVICE_URL', 'http://localhost:4000'));
            $key = env('NOTIFICATION_SERVICE_KEY', 'learnsphere_notif_secret_2026');
            $client = new \GuzzleHttp\Client(['timeout' => 2]);
            $client->post("$url/notify", ['json' => compact('userId','type','title','body') + $extra, 'headers' => ['X-Service-Key' => $key]]);
        } catch (\Exception $e) { /* silent — notification service may not be running */ }
    }
}
