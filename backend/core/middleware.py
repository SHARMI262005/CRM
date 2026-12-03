import threading

_thread_locals = threading.local()

def get_current_user():
    request = getattr(_thread_locals, 'request', None)
    if request and hasattr(request, 'user'):
        from django.contrib.auth.models import AnonymousUser
        if not isinstance(request.user, AnonymousUser):
            return request.user
    return None

class ThreadLocalUserMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        _thread_locals.request = request
        response = self.get_response(request)
        _thread_locals.request = None
        return response