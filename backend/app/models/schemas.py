from enum import Enum
from typing import Optional
from pydantic import BaseModel, model_validator

class Operation(str, Enum):
    add = "add"
    subtract = "subtract"
    multiply = "multiply"
    divide = "divide"
    power = "power"
    sqrt = "sqrt"
    percent = "percent"

class CalculateRequest(BaseModel):
    operation: Operation
    a: float
    b: Optional[float] = None
    
    @model_validator(mode='after')
    def validate_operands(self) -> 'CalculateRequest':
        # sqrt only needs a; all others need b
        if self.operation != Operation.sqrt and self.b is None:
            raise ValueError(f"Operation '{self.operation.value}' requires operand 'b'")
        return self

class CalculateResponse(BaseModel):
    result: float
    operation: str
    expression: str

class ErrorResponse(BaseModel):
    detail: str
