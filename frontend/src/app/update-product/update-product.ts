import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../product';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-update-product',
  imports: [CommonModule, FormsModule],
  templateUrl: './update-product.html',
  styleUrl: './update-product.css'
})
export class UpdateProduct implements OnInit {
  product: Product = {
    _id: '',
    id: 0,
    name: '',
    description: '',
    price: 0,
    units: 0
  };

  loading = false;
  error: string | null = null;
  success: string | null = null;
  productId: string | null = null;

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    if (this.productId) {
      this.loadProduct();
    } else {
      this.error = 'Product ID not found';
    }
  }

  loadProduct(): void {
    if (!this.productId) return;

    this.loading = true;
    this.productService.getProducts().subscribe({
      next: (products) => {
        const foundProduct = products.find(p => p._id === this.productId);
        if (foundProduct) {
          this.product = { ...foundProduct };
        } else {
          this.error = 'Product not found';
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load product';
        this.loading = false;
        console.error('Error loading product:', error);
      }
    });
  }

  onSubmit(): void {
    if (!this.validateForm() || !this.productId) return;

    this.loading = true;
    this.error = null;
    this.success = null;

    const updateData = {
      id: this.product.id,
      name: this.product.name,
      description: this.product.description,
      price: this.product.price,
      units: this.product.units
    };

    this.productService.updateProduct(this.productId, updateData).subscribe({
      next: (updatedProduct) => {
        this.loading = false;
        this.success = 'Product updated successfully!';
        setTimeout(() => {
          this.router.navigate(['/products']);
        }, 1500);
      },
      error: (error) => {
        this.loading = false;
        this.error = 'Failed to update product. Please try again.';
        console.error('Error updating product:', error);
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
