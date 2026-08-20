from rest_framework import serializers


class ReaderSerializer(serializers.Serializer):
    """Schema para la colección 'readers'."""
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    membership_type = serializers.ChoiceField(choices=["STANDARD", "PREMIUM", "STUDENT"])
    is_active = serializers.BooleanField(default=True)


class LoanEventSerializer(serializers.Serializer):
    """Schema para la colección 'loan_events'.
    loan_id referencia el id del préstamo creado en PostgreSQL.
    """
    loan_id = serializers.IntegerField()
    event_type = serializers.ChoiceField(
        choices=["CREATED", "RETURNED", "RENEWED", "OVERDUE_MARKED", "LOST_MARKED"]
    )
    source = serializers.ChoiceField(choices=["WEB", "MOBILE", "SYSTEM"], default="SYSTEM")
    note = serializers.CharField(required=False, allow_blank=True, default="")