from datetime import datetime, timezone as dt_timezone

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework import status
from bson import ObjectId
from bson.errors import InvalidId

from .mongo import readers_col, loan_events_col, fix_id
from .mongo_serializers import ReaderSerializer, LoanEventSerializer


def _oid_or_none(id_str: str):
    try:
        return ObjectId(id_str)
    except InvalidId:
        return None


# ------------------------- READERS -------------------------

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticatedOrReadOnly])
def readers_list_create(request):
    if request.method == "GET":
        docs = [fix_id(d) for d in readers_col.find({})]
        return Response(docs)

    serializer = ReaderSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = dict(serializer.validated_data)
    data["created_at"] = datetime.now(dt_timezone.utc)

    res = readers_col.insert_one(data)
    doc = readers_col.find_one({"_id": res.inserted_id})
    return Response(fix_id(doc), status=status.HTTP_201_CREATED)


# ---------------------- LOAN EVENTS -------------------------

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticatedOrReadOnly])
def loan_events_list_create(request):
    if request.method == "GET":
        query = {}
        loan_id = request.query_params.get("loan_id")
        if loan_id:
            query["loan_id"] = int(loan_id)

        docs = [fix_id(d) for d in loan_events_col.find(query).sort("created_at", -1)]
        return Response(docs)

    serializer = LoanEventSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = dict(serializer.validated_data)
    data["created_at"] = datetime.now(dt_timezone.utc)

    res = loan_events_col.insert_one(data)
    doc = loan_events_col.find_one({"_id": res.inserted_id})
    return Response(fix_id(doc), status=status.HTTP_201_CREATED)