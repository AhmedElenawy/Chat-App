from rest_framework.pagination import CursorPagination, BasePagination  
from rest_framework.response import Response

class MessagePagination(CursorPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    ordering = ('-timestamp', '-id')    

# class ChangeLogPagination(CursorPagination):
#     page_size = 20
#     page_size_query_param = 'page_size'
#     # Fix: ('id') evaluates to string 'id', not a tuple. DRF CursorPagination
#     # iterates the ordering, so iterating the string 'id' yields ('i', 'd') →
#     # FieldError crash. The trailing comma makes it a proper single-element tuple.
#     ordering = ('id',)
class ChangeLogPagination(BasePagination):
    page_size = 50
    page_size_query_param = 'page_size'
    max_page_size = 200

    def paginate_queryset(self, queryset, request, view=None):
        self.request = request

        last_id_param = request.query_params.get('last_id', 0)
        try:
            self.last_id = int(last_id_param)
        except (ValueError, TypeError):
            self.last_id = 0

        page_size = request.query_params.get(self.page_size_query_param, self.page_size)
        try:
            page_size = min(int(page_size), self.max_page_size)
        except (ValueError, TypeError):
            page_size = self.page_size

        if self.last_id:
            queryset = queryset.filter(id__gt=self.last_id)

        queryset = queryset.order_by('id')
        results = list(queryset[:page_size + 1])

        self.has_next = len(results) > page_size
        self.page = results[:page_size]
        return self.page

    def get_paginated_response(self, data):
        if self.page:
            next_last_id = self.page[-1].id
        else:
            next_last_id = self.last_id

        return Response({
            'results': data,
            'last_id': next_last_id,
            'has_next': self.has_next,
        })