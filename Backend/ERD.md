```mermaid
erDiagram

        appointmentStatus {
            SCHEDULED SCHEDULED
COMPLETED COMPLETED
CANCELED CANCELED
        }
    


        userRole {
            ADMIN ADMIN
EMPLOYEE EMPLOYEE
        }
    


        DetailsType {
            DIAGNOSIS DIAGNOSIS
THERAPY THERAPY
REPORT REPORT
        }
    


        InvoiceStatus {
            PENDING PENDING
PAID PAID
OVERDUE OVERDUE
CANCELED CANCELED
        }
    


        PaymentMethod {
            CASH CASH
CREDIT_CARD CREDIT_CARD
BANK_TRANSFER BANK_TRANSFER
CHECK CHECK
OTHER OTHER
        }
    
  "User" {
    Int id "🗝️"
    String name 
    String phoneNumber 
    String email 
    String password 
    userRole role 
    String specialization 
    }
  

  "Doctor" {
    Int id "🗝️"
    String specialization 
    String phoneNumber 
    String email "❓"
    }
  

  "Patient" {
    Int id "🗝️"
    String name 
    String fiscalCode "❓"
    String email "❓"
    String phoneNumber "❓"
    }
  

  "Appointment" {
    Int id "🗝️"
    String description 
    DateTime date 
    DateTime start_time 
    DateTime end_time 
    appointmentStatus status 
    PaymentMethod paymentMethod "❓"
    }
  

  "Details" {
    Int id "🗝️"
    DetailsType type 
    String content 
    DateTime createdAt 
    Int version 
    }
  

  "Invoices" {
    Int id "🗝️"
    DateTime invoiceDate 
    Float total 
    InvoiceStatus status 
    String notes "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Payment" {
    Int id "🗝️"
    Float amount 
    DateTime paymentDate 
    PaymentMethod method 
    String status 
    DateTime createdAt 
    }
  
    "User" |o--|| "userRole" : "enum:role"
    "Doctor" |o--|| "User" : "user"
    "Patient" |o--|o "User" : "user"
    "Appointment" |o--|| "appointmentStatus" : "enum:status"
    "Appointment" |o--|o "PaymentMethod" : "enum:paymentMethod"
    "Appointment" }o--|| "User" : "createdBy"
    "Appointment" }o--|o "Doctor" : "doctor"
    "Appointment" }o--|| "Patient" : "patient"
    "Details" |o--|| "DetailsType" : "enum:type"
    "Details" }o--|| "Doctor" : "doctor"
    "Details" }o--|| "Appointment" : "appointment"
    "Invoices" |o--|| "InvoiceStatus" : "enum:status"
    "Invoices" |o--|| "Appointment" : "appointment"
    "Payment" |o--|| "PaymentMethod" : "enum:method"
    "Payment" }o--|| "Invoices" : "invoice"
```
