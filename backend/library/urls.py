from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import BookViewSet, LoanViewSet
from .mongo_views import readers_list_create, loan_events_list_create

router = DefaultRouter()
router.register(r"books", BookViewSet, basename="books")
router.register(r"loans", LoanViewSet, basename="loans")

urlpatterns = [
    path("readers/", readers_list_create),
    path("loan-events/", loan_events_list_create),
]

urlpatterns += router.urls