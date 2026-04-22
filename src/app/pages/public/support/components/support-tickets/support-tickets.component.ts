import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SupportTicketService } from '../../services/support-ticket.service';
import { CreateSupportTicketRequest, SupportCategory, Priority } from '../../models/support.model';

@Component({
  selector: 'app-support-tickets',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './support-tickets.component.html',
  styleUrls: ['./support-tickets.component.scss']
})
export class SupportTicketsComponent {
  private supportTicketService = inject(SupportTicketService);
  private translateService = inject(TranslateService);

  isSubmitting = false;
  showSuccess = false;
  errorMessage = '';
  ticketId: string | null = null;

  ticketForm = {
    name: '',
    email: '',
    subject: '',
    category: '1', // Default to TechnicalSupport
    priority: '2', // Default to Medium
    message: ''
  };

  categories = [
    { id: '1', name: 'SUPPORT.TICKET.CATEGORIES.TECHNICAL' },
    { id: '2', name: 'SUPPORT.TICKET.CATEGORIES.BILLING' },
    { id: '3', name: 'SUPPORT.TICKET.CATEGORIES.SALES' },
    { id: '4', name: 'SUPPORT.TICKET.CATEGORIES.GENERAL' }
  ];

  priorities = [
    { id: '1', name: 'SUPPORT.TICKET.PRIORITIES.LOW' },
    { id: '2', name: 'SUPPORT.TICKET.PRIORITIES.MEDIUM' },
    { id: '3', name: 'SUPPORT.TICKET.PRIORITIES.HIGH' },
    { id: '4', name: 'SUPPORT.TICKET.PRIORITIES.CRITICAL' }
  ];

  submitTicket() {
    if (!this.ticketForm.name || !this.ticketForm.email || !this.ticketForm.subject || !this.ticketForm.message) {
      this.errorMessage = this.translateService.instant('VALIDATION.REQUIRED_FIELDS');
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.showSuccess = false;

    const request: CreateSupportTicketRequest = {
      fullName: this.ticketForm.name,
      email: this.ticketForm.email,
      subject: this.ticketForm.subject,
      category: parseInt(this.ticketForm.category) as SupportCategory,
      priority: parseInt(this.ticketForm.priority) as Priority,
      message: this.ticketForm.message
    };

    this.supportTicketService.createTicket(request).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response.isSuccess) {
          this.showSuccess = true;
          this.ticketId = response.data || null;
          this.resetForm();
        } else {
          this.errorMessage = response.error?.message || this.translateService.instant('SUPPORT.TICKET.ERROR');
        }
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = this.translateService.instant('SUPPORT.TICKET.ERROR');
        console.error('Ticket submission error:', err);
      }
    });
  }

  private resetForm() {
    this.ticketForm = {
      name: '',
      email: '',
      subject: '',
      category: '1',
      priority: '2',
      message: ''
    };
  }
}
