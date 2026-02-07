{
  "type": "object",
  "required": ["name", "price", "to", "startDate", "images", "servicesIncluded", "isRefundable"],
  "properties": {
    "name": {
      "type": "string",
      "description": "The name of the offer",
      "example": "Summer Deal"
    },
    "price": {
      "type": "object",
      "required": ["adult", "children", "infant"],
      "description": "The price details of the offer",
      "properties": {
        "adult": { "type": "number" },
        "children": { "type": "number" },
        "infant": { "type": "number" }
      }
    },
    "from": {
      "type": "string",
      "format": "ObjectId",
      "description": "The departure location (ObjectId or name)",
      "example": "507f1f77bcf86cd799439011"
    },
    "to": {
      "type": "string",
      "format": "ObjectId",
      "description": "The destination location (ObjectId or name)",
      "example": "507f1f77bcf86cd799439012"
    },
    "startDate": {
      "type": "string",
      "format": "date-time",
      "description": "The start date of the offer",
      "example": "2024-06-15T00:00:00.000Z"
    },
    "endDate": {
      "type": "string",
      "format": "date-time",
      "description": "The end date of the offer (optional for one-way trips)",
      "example": "2024-06-20T00:00:00.000Z"
    },
    "images": {
      "type": "array",
      "description": "List of image ObjectIds associated with the offer. Can be array of strings, ObjectIds, or objects with 'id' property.",
      "items": {
        "oneOf": [
          { "type": "string", "format": "ObjectId" },
          { "type": "object", "properties": { "id": { "type": "string", "format": "ObjectId" } }, "required": ["id"] }
        ]
      },
      "minItems": 1,
      "example": ["6984b9f55f338d10c7e030c0", "6984ba025f338d10c7e030e3"]
    },
    "videos": {
      "type": "array",
      "description": "List of video ObjectIds associated with the offer (max 3 videos, 50MB each)",
      "items": { "type": "string", "format": "ObjectId" },
      "maxItems": 3,
      "example": ["6984b9f55f338d10c7e030c0"]
    },
    "agency": {
      "type": "string",
      "format": "ObjectId",
      "description": "Agency responsible for the offer (optional)",
      "example": "507f1f77bcf86cd799439013"
    },
    "offerType": {
      "type": "string",
      "enum": ["flightOnly", "hotelOnly", "fullPackage"],
      "description": "Type of the offer (optional)",
      "example": "fullPackage"
    },
    "status": {
      "type": "string",
      "enum": ["pending", "active", "deactive", "completed", "expired"],
      "description": "Status of the offer (optional)",
      "example": "active"
    },
    "category": {
      "type": "array",
      "description": "Categories of the offer (optional, array of ObjectIds)",
      "items": { "type": "string", "format": "ObjectId" },
      "example": ["507f1f77bcf86cd799439014"]
    },
    "request": {
      "type": "string",
      "description": "Request ID (optional) - can be ObjectId or short requestId (e.g., 'RBVNY')",
      "example": "RBVNY"
    },
    "servicesIncluded": {
      "type": "object",
      "description": "Details of services included in the offer",
      "properties": {
        "flights": {
          "type": "array",
          "description": "List of flight details or their ObjectIds (can be empty)",
          "items": {
            "oneOf": [
              { "type": "string", "format": "ObjectId" },
              { "$ref": "#/definitions/CreateFlightDto" }
            ]
          }
        },
        "hotel": {
          "type": "object",
          "description": "Hotel details included in the offer",
          "properties": {
            "data": { "type": "string", "format": "ObjectId" },
            "roomType": { "type": "string" },
            "roomAvailability": { "type": "object", "additionalProperties": { "type": "number" } },
            "room": { "$ref": "#/definitions/HotelRoomDto" },
            "rooms": { "type": "array", "items": { "$ref": "#/definitions/HotelRoomDto" } }
          }
        },
        "activities": {
          "type": "array",
          "description": "Optional list of activities included in the offer",
          "items": { "type": "string" }
        }
      }
    },
    "returnHour": {
      "type": "string",
      "description": "Return hour (optional, passthrough field used by FE)",
      "example": "14:30"
    },
    "hour": {
      "type": "string",
      "description": "Hour (optional, passthrough field used by FE)",
      "example": "10:00"
    },
    "toLabel": {
      "type": "string",
      "description": "To label (optional, passthrough field used by FE)",
      "example": "Kuwait City"
    },
    "toCityCode": {
      "type": "string",
      "description": "To city code (optional, passthrough field used by FE)",
      "example": "KWI"
    },
    "roundTrip": {
      "type": "boolean",
      "description": "Whether this offer is a round trip",
      "example": false
    },
    "expiredDate": {
      "type": "string",
      "format": "date-time",
      "description": "The expiration date of the offer (optional)",
      "example": "2024-07-01T00:00:00.000Z"
    },
    "description": {
      "type": "string",
      "description": "Description of the offer (optional)",
      "example": "Amazing summer vacation package"
    },
    "expiredHours": {
      "type": "number",
      "description": "Expiration time in hours (optional)",
      "example": 48
    },
    "expireDuration": {
      "type": "number",
      "description": "Expiration duration in minutes from the request (optional, manually entered by frontend)",
      "example": 1420
    },
    "totalPrice": {
      "type": "number",
      "description": "Total price (optional)",
      "example": 440
    },
    "quantity": {
      "type": "number",
      "description": "Available quantity for the offer (optional)",
      "example": 10
    },
    "personsCount": {
      "type": "number",
      "description": "Minimum number of persons required to book the offer (optional)",
      "example": 2
    },
    "isRefundable": {
      "type": "boolean",
      "description": "Whether the offer is refundable",
      "example": true
    },
    "terminal": {
      "type": "string",
      "description": "Terminal information for the offer",
      "example": "Terminal 1"
    },
    "notes": {
      "type": "string",
      "description": "Notes for the offer (English)",
      "example": "Special instructions or notes about this offer"
    },
    "notesAr": {
      "type": "string",
      "description": "Notes for the offer (Arabic)",
      "example": "ملاحظات خاصة أو تعليمات حول هذا العرض"
    }
  }
}