/**
 * WTN Full-Stack Practice - TypeScript Exercise 04: Abstract Base Class Person
 */

import type { Identifiable } from "./interfaces.ts";

export abstract class Person implements Identifiable {
  public readonly id: number;
  protected _fullName: string;
  protected _email: string;

  constructor(id: number, fullName: string, email: string) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error(`ID must be a positive integer. Received: ${id}`);
    }
    this.id = id;
    this._fullName = "";
    this._email = "";
    this.fullName = fullName;
    this.email = email;
  }

  public get fullName(): string {
    return this._fullName;
  }

  public set fullName(value: string) {
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      throw new Error("Name must be at least 2 characters long.");
    }
    this._fullName = trimmed;
  }

  public get email(): string {
    return this._email;
  }

  public set email(value: string) {
    const trimmed = value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      throw new Error(`Invalid email: "${value}"`);
    }
    this._email = trimmed;
  }

  // Must be implemented by concrete subclasses
  public abstract getRole(): string;

  public getProfileSummary(): string {
    return `[#${this.id}] ${this._fullName} <${this._email}> (${this.getRole()})`;
  }
}
