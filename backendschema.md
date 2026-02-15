{
  "servicesIncluded": {
    "flights": [
      {
        "amadeusOffer": {
          "type": "flight-offer",
          "id": "9",
          "source": "GDS",
          "instantTicketingRequired": false,
          "nonHomogeneous": false,
          "oneWay": false,
          "isUpsellOffer": false,
          "lastTicketingDate": "2026-01-16",
          "lastTicketingDateTime": "2026-01-16",
          "numberOfBookableSeats": 4,
          "itineraries": [
            {
              "duration": "PT47H15M",
              "segments": [
                {
                  "departure": {
                    "iataCode": "CAI",
                    "terminal": "2",
                    "at": "2026-01-16T00:50:00"
                  },
                  "arrival": {
                    "iataCode": "DXB",
                    "terminal": "3",
                    "at": "2026-01-16T06:10:00"
                  },
                  "carrierCode": "EK",
                  "number": "926",
                  "aircraft": {
                    "code": "388"
                  },
                  "operating": {
                    "carrierCode": "EK"
                  },
                  "duration": "PT3H20M",
                  "id": "34",
                  "numberOfStops": 0,
                  "blacklistedInEU": false
                },
                {
                  "departure": {
                    "iataCode": "DXB",
                    "terminal": "3",
                    "at": "2026-01-17T03:30:00"
                  },
                  "arrival": {
                    "iataCode": "YYZ",
                    "terminal": "1",
                    "at": "2026-01-17T08:50:00"
                  },
                  "carrierCode": "EK",
                  "number": "241",
                  "aircraft": {
                    "code": "388"
                  },
                  "operating": {
                    "carrierCode": "EK"
                  },
                  "duration": "PT14H20M",
                  "id": "35",
                  "numberOfStops": 0,
                  "blacklistedInEU": false
                },
                {
                  "departure": {
                    "iataCode": "YYZ",
                    "terminal": "1",
                    "at": "2026-01-17T16:15:00"
                  },
                  "arrival": {
                    "iataCode": "YXU",
                    "at": "2026-01-17T17:05:00"
                  },
                  "carrierCode": "EK",
                  "number": "5779",
                  "aircraft": {
                    "code": "DH4"
                  },
                  "operating": {
                    "carrierName": "AIR CANADA EXPRESS - JAZZ"
                  },
                  "duration": "PT50M",
                  "id": "36",
                  "numberOfStops": 0,
                  "blacklistedInEU": false
                }
              ]
            }
          ],
          "price": {
            "currency": "EUR",
            "total": "968.35",
            "base": "725.00",
            "fees": [
              {
                "amount": "0.00",
                "type": "SUPPLIER"
              },
              {
                "amount": "0.00",
                "type": "TICKETING"
              }
            ],
            "grandTotal": "968.35"
          },
          "pricingOptions": {
            "fareType": ["PUBLISHED"],
            "includedCheckedBagsOnly": true
          },
          "validatingAirlineCodes": ["EK"],
          "travelerPricings": [
            {
              "travelerId": "1",
              "fareOption": "STANDARD",
              "travelerType": "ADULT",
              "price": {
                "currency": "EUR",
                "total": "968.35",
                "base": "725.00"
              },
              "fareDetailsBySegment": [
                {
                  "segmentId": "34",
                  "cabin": "ECONOMY",
                  "fareBasis": "ULSOSEG1",
                  "class": "U",
                  "includedCheckedBags": {
                    "quantity": 2
                  },
                  "includedCabinBags": {
                    "quantity": 1
                  }
                },
                {
                  "segmentId": "35",
                  "cabin": "ECONOMY",
                  "fareBasis": "ULSOSEG1",
                  "class": "U",
                  "includedCheckedBags": {
                    "quantity": 2
                  },
                  "includedCabinBags": {
                    "quantity": 1
                  }
                },
                {
                  "segmentId": "36",
                  "cabin": "ECONOMY",
                  "fareBasis": "ULSOSEG1",
                  "class": "U",
                  "includedCheckedBags": {
                    "quantity": 2
                  },
                  "includedCabinBags": {
                    "quantity": 1
                  }
                }
              ]
            }
          ]
        },
        "flightType": "departure",
        "flightNumber": "9",
        "segments": [
          {
            "segmentNumber": 1,
            "flightNumber": "926",
            "airline": "679b20fe5dfcf6cd2edebfe0",
            "luggageKG": 12,
            "from": {
              "airport": null,
              "city": "675024a2e9d329e9ee304e3d",
              "date": "2026-01-16T00:50:00.000Z",
              "hour": "12:50:00 AM"
            },
            "to": {
              "airport": null,
              "city": "675024a1e9d329e9ee301bd8",
              "date": "2026-01-16T06:10:00.000Z",
              "hour": "6:10:00 AM"
            },
            "durationMinutes": 200,
            "class": "economy",
            "terminal": "",
            "pieces": 2
          },
          {
            "segmentNumber": 2,
            "flightNumber": "241",
            "airline": "679b20fe5dfcf6cd2edebfe0",
            "luggageKG": 12,
            "from": {
              "airport": null,
              "city": "675024a1e9d329e9ee301bd8",
              "date": "2026-01-17T03:30:00.000Z",
              "hour": "3:30:00 AM"
            },
            "to": {
              "airport": null,
              "city": "6750249ce9d329e9ee2f71a6",
              "date": "2026-01-17T08:50:00.000Z",
              "hour": "8:50:00 AM"
            },
            "durationMinutes": 860,
            "class": "economy",
            "terminal": "",
            "pieces": 2
          },
          {
            "segmentNumber": 3,
            "flightNumber": "5779",
            "airline": "679b20fe5dfcf6cd2edebfe0",
            "luggageKG": 12,
            "from": {
              "airport": null,
              "city": "6750249ce9d329e9ee2f71a6",
              "date": "2026-01-17T16:15:00.000Z",
              "hour": "4:15:00 PM"
            },
            "to": {
              "airport": null,
              "city": "675024a0e9d329e9ee3016ee",
              "date": "2026-01-17T17:05:00.000Z",
              "hour": "5:05:00 PM"
            },
            "durationMinutes": 50,
            "class": "economy",
            "terminal": "",
            "pieces": 2
          }
        ],
        "class": "economy",
        "luggage": 12,
        "pieces": 2,
        "carryOnPieces": 1
      }
    ],
    "hotel": {
      "data": "695cad8dcfb8ca3d0d492a49",
      "rooms": [
        {
          "roomId": "33a23e7a-b1ee-4222-85fb-8dd0fe28675a",
          "roomName": "Single Room",
          "description": "The unit has 1 bed.",
          "maxOccupancy": 0,
          "maxChildren": 0,
          "roomSize": "122",
          "bedTypes": [
            {
              "name": "Single bed(s)",
              "count": 1
            }
          ],
          "facilities": [
            {
              "name": "Refrigerator",
              "type": ""
            }
          ],
          "highlights": [
            {
              "name": "",
              "translatedName": "Free WiFi"
            },
            {
              "name": "",
              "translatedName": "Refrigerator"
            },
            {
              "name": "",
              "translatedName": "Desk"
            }
          ],
          "photos": [
            {
              "url": "https://cf.bstatic.com/xdata/images/hotel/640x200/583755483.jpg?k=9e1bba7d18e21a2e7ad25add3d44c0b5435cbc686b06dc11edb90ee20d21bb72&o=",
              "urlMax": "",
              "urlOriginal": "https://cf.bstatic.com/xdata/images/hotel/max500/583755483.jpg?k=9e1bba7d18e21a2e7ad25add3d44c0b5435cbc686b06dc11edb90ee20d21bb72&o="
            },
            {
              "url": "https://cf.bstatic.com/xdata/images/hotel/640x200/583756379.jpg?k=01196ccfcd2100b3dafce7eae0b3de3fbddd71b7d50af0bd3fd3baa757f49272&o=",
              "urlMax": "",
              "urlOriginal": "https://cf.bstatic.com/xdata/images/hotel/max500/583756379.jpg?k=01196ccfcd2100b3dafce7eae0b3de3fbddd71b7d50af0bd3fd3baa757f49272&o="
            },
            {
              "url": "https://cf.bstatic.com/xdata/images/hotel/640x200/583756380.jpg?k=6f73ab1ce98d3b96ec40abe9378a924facd5de21d1892a3f68e90294a7fb5a50&o=",
              "urlMax": "",
              "urlOriginal": "https://cf.bstatic.com/xdata/images/hotel/max500/583756380.jpg?k=6f73ab1ce98d3b96ec40abe9378a924facd5de21d1892a3f68e90294a7fb5a50&o="
            },
            {
              "url": "https://cf.bstatic.com/xdata/images/hotel/640x200/583756381.jpg?k=aedc641d10d5e250de07e5e07bacbe5f7a7bcbe9504664fb8c623c664e0599cc&o=",
              "urlMax": "",
              "urlOriginal": "https://cf.bstatic.com/xdata/images/hotel/max500/583756381.jpg?k=aedc641d10d5e250de07e5e07bacbe5f7a7bcbe9504664fb8c623c664e0599cc&o="
            },
            {
              "url": "https://cf.bstatic.com/xdata/images/hotel/640x200/583756377.jpg?k=0989685f07e52916447eff16c055dfbc08684163d68adf1d22caefb294f18616&o=",
              "urlMax": "",
              "urlOriginal": "https://cf.bstatic.com/xdata/images/hotel/max500/583756377.jpg?k=0989685f07e52916447eff16c055dfbc08684163d68adf1d22caefb294f18616&o="
            },
            {
              "url": "https://cf.bstatic.com/xdata/images/hotel/640x200/592875866.jpg?k=681e796cc58b158a8b333ddd27e6bc732edd34acdd8e039fb6ad620c410b5aeb&o=",
              "urlMax": "",
              "urlOriginal": "https://cf.bstatic.com/xdata/images/hotel/max500/592875866.jpg?k=681e796cc58b158a8b333ddd27e6bc732edd34acdd8e039fb6ad620c410b5aeb&o="
            },
            {
              "url": "https://cf.bstatic.com/xdata/images/hotel/640x200/673352482.jpg?k=a60c7b17e246e7efdce707b429b7a792c78f0508bd7829a4c5a6a637d6f93ff4&o=",
              "urlMax": "",
              "urlOriginal": "https://cf.bstatic.com/xdata/images/hotel/max500/673352482.jpg?k=a60c7b17e246e7efdce707b429b7a792c78f0508bd7829a4c5a6a637d6f93ff4&o="
            },
            {
              "url": "https://cf.bstatic.com/xdata/images/hotel/640x200/673352611.jpg?k=039a7ee3f6e4967a21284009c1e6fc9132e30815cff3758602c8a3eea205084d&o=",
              "urlMax": "",
              "urlOriginal": "https://cf.bstatic.com/xdata/images/hotel/max500/673352611.jpg?k=039a7ee3f6e4967a21284009c1e6fc9132e30815cff3758602c8a3eea205084d&o="
            },
            {
              "url": "https://cf.bstatic.com/xdata/images/hotel/640x200/673352767.jpg?k=aee26cb6d1c3aa59b0cbb100b9e209432167f0463965b63dca49de7ef75f122a&o=",
              "urlMax": "",
              "urlOriginal": "https://cf.bstatic.com/xdata/images/hotel/max500/673352767.jpg?k=aee26cb6d1c3aa59b0cbb100b9e209432167f0463965b63dca49de7ef75f122a&o="
            }
          ],
          "price": {
            "currency": "",
            "amount": 0,
            "amountFormatted": "0 "
          },
          "isRefundable": false,
          "isBestDeal": false
        }
      ],
      "availableRoomTypes": ["Single Room"],
      "roomAvailability": {
        "Single Room": 1
      }
    }
  },
  "to": "675024a0e9d329e9ee3016ee",
  "hotelCity": "675024a1e9d329e9ee302608",
  "returnHour": "0",
  "hour": "0",
  "offerType": "fullPackage",
  "from": "675024a2e9d329e9ee304e3d",
  "isRefundable": true,
  "category": ["6731c7cb9fecc8339ececf6f"],
  "roundTrip": false,
  "endDate": "2026-01-30T00:00:00.000Z",
  "expiredDate": "2026-01-09T21:59:00.000Z",
  "startDate": "2026-01-16T00:00:00.000Z",
  "quantity": 12,
  "personsCount": 2,
  "notes": "test notes in offer details",
  "price": {
    "infant": 80,
    "children": 311,
    "adult": 322
  },
  "nameAr": "تيست اوفر",
  "name": "test new offer ",
  "fromLabel": "cairo egypt",
  "toLabel": "london united kingdom",
  "fromCityCode": "CAI",
  "toCityCode": "YXU",
  "images": ["695e35c99eaed26519c6d2b6"],
  "videos": []
}