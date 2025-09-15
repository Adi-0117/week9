import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../product';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-add-product',
  imports: [CommonModule, FormsModule],
  templateUrl: './add-product.html',
  styleUrl: './add-product.css'
})
export class AddProduct {
  product: Omit<Product, '_id'> = {
    id: 0,
    name: '',
    description: '',
    price: 0,
    units: 0
  };

  loading = false;
  error: string | null = null;
  success: string | null = null;

  constructor(
    private productService: ProductService,
    private router: Router
  ) {}

  onSubmit(): void {
    if (!this.validateForm()) return;

    this.loading = true;
    this.error = null;
    this.success = null;

    this.productService.addProduct(this.product).subscribe({
      next: (newProduct) => {
        this.loading = false;
        this.success = 'Product added successfully!';
        setTimeout(() => {
          this.router.navigate(['/products']);
        }, 1500);
      },
      error: (error) => {
        this.loading = false;
        if (error.status === 409) {
          this.error = `Product with ID ${this.product.id} already exists. Please use a different ID.`;
        } else {
          this.error = 'Failed to add product. Please try again.';
        }
        console.error('Error adding product:', error);
      }
    });
  }

  validateForm(): boolean {
    if (!this.product.name.trim()) {
      this.error = 'Product name is required.';
      return false;
    }
    if (!this.product.description.trim()) {
      this.error = 'Product description is required.';
      return false;
    }
    if (this.product.id <= 0) {
      this.error = 'Product ID must be a positive number.';
      return false;
    }
    if (this.product.price <= 0) {
      this.error = 'Product price must be greater than 0.';
      return false;
    }
    if (this.product.units < 0) {
      this.error = 'Product units cannot be negative.';
      return false;
    }
    return true;
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
