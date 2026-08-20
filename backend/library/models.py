from django.db import models


class Book(models.Model):
    """Libro (tabla books)."""

    class Status(models.TextChoices):
        AVAILABLE = "AVAILABLE", "Available"
        LOANED = "LOANED", "Loaned"
        RESERVED = "RESERVED", "Reserved"
        LOST = "LOST", "Lost"
        MAINTENANCE = "MAINTENANCE", "Maintenance"

    isbn = models.CharField(max_length=20, unique=True)
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=150)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.AVAILABLE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "library_book"
        ordering = ["title"]

    def __str__(self):
        return f"{self.title} ({self.isbn})"


class Loan(models.Model):
    """Préstamo (tabla loans)."""

    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        RETURNED = "RETURNED", "Returned"
        OVERDUE = "OVERDUE", "Overdue"
        LOST = "LOST", "Lost"

    book = models.ForeignKey(Book, on_delete=models.PROTECT, related_name="loans")
    reader_name = models.CharField(max_length=150)
    loan_date = models.DateTimeField()
    due_date = models.DateTimeField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "library_loan"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status"], name="idx_loan_status_orm"),
        ]

    def __str__(self):
        return f"{self.reader_name} -> {self.book.title} ({self.status})"