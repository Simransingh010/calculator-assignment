from fastapi import APIRouter, HTTPException
from app.models.schemas import CalculateRequest, CalculateResponse, ErrorResponse
from app.services import calculator

router = APIRouter(tags=["calculator"])

@router.post("/calculate", response_model=CalculateResponse, responses={400: {"model": ErrorResponse}})
def calculate_endpoint(request: CalculateRequest):
    try:
        result, expression = calculator.calculate(request.operation, request.a, request.b)
        return CalculateResponse(
            result=result,
            operation=request.operation.value,
            expression=expression
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
