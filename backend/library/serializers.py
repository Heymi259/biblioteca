from rest_framework import serializers
from .models import Book, Loan


class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = ["id", "isbn", "title", "author", "status", "created_at"]


class LoanSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(source="book.title", read_only=True)

    class Meta:
        model = Loan
        fields = [
            "id", "book", "book_title", "reader_name",
            "loan_date", "due_date", "status", "created_at",
        ]

    def validate(self, attrs):
        loan_date = attrs.get("loan_date")
        due_date = attrs.get("due_date")
        if loan_date and due_date and due_date < loan_date:
            raise serializers.ValidationError(
                {"due_date": "No puede ser anterior a la fecha de préstamo (loan_date)."}
            )
        return attrs