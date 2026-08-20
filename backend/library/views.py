from datetime import datetime, timezone as dt_timezone

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticatedOrReadOnly

from .models import Book, Loan
from .serializers import BookSerializer, LoanSerializer
from .mongo import loan_events_col


class BookViewSet(viewsets.ModelViewSet):
    """GET /api/books/  (lista libros)."""
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    http_method_names = ["get", "post", "head", "options"]


class LoanViewSet(viewsets.ModelViewSet):
    """
    GET  /api/loans/  (lista préstamos)
    POST /api/loans/  (crea préstamo y genera evento en Mongo loan_events)
    """
    queryset = Loan.objects.select_related("book").all()
    serializer_class = LoanSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    http_method_names = ["get", "post", "head", "options"]
    filterset_fields = ["status", "book"]
    search_fields = ["reader_name"]
    ordering_fields = ["loan_date", "due_date", "created_at"]

    def perform_create(self, serializer):
        loan = serializer.save()
        loan_events_col.insert_one({
            "loan_id": loan.id,
            "event_type": "CREATED",
            "source": "WEB",
            "note": f"Préstamo creado para {loan.reader_name} — libro: {loan.book.title}",
            "created_at": datetime.now(dt_timezone.utc),
        })