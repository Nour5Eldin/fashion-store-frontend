import { Injectable }    from "@angular/core";
import { HttpClient }    from "@angular/common/http";
import { Observable, forkJoin, of } from "rxjs";
import { map, switchMap, catchError } from "rxjs/operators";
import { API }           from "../../../core/config/api.config";
import {
  ApiResponse,
  NavCategory,
  NavSubcategory,
  Category,
  Subcategory,
} from "../../../core/models/api-response.model";

@Injectable({ providedIn: "root" })
export class ProductCategoryService {

  constructor(private http: HttpClient) {}
  getCategoriesWithSubs(): Observable<ApiResponse<NavCategory[]>> {
    return this.http.get<ApiResponse<Category[]>>(API.CATEGORIES.BASE).pipe(
      switchMap(catRes => {
        const categories = catRes.data;

        if (!categories.length) {
          return of({ ...catRes, data: [] as NavCategory[] });
        }

        const subRequests = categories.map(cat =>
          this.http.get<ApiResponse<Subcategory[]>>(
            API.CATEGORIES.SUBS,
            { params: { categoryId: cat._id } }
          ).pipe(
            map(subRes => subRes.data),
            catchError(() => of([] as Subcategory[]))
          )
        );

        return forkJoin(subRequests).pipe(
          map(allSubs => ({
            ...catRes,
            data: categories.map((cat, i) => ({
              _id:           cat._id,
              title:         cat.title,
              slug:          cat.slug,
              isActive:      cat.isActive,
              subcategories: allSubs[i],
            })) as NavCategory[],
          }))
        );
      })
    );
  }
  getHeaderCategories(
    titles: string[]
  ): Observable<ApiResponse<NavCategory[]>> {
    return this.getCategoriesWithSubs().pipe(
      map(res => ({
        ...res,
        data: res.data.filter(cat =>
          titles.some(t =>
            cat.title.toLowerCase().includes(t.toLowerCase())
          )
        ),
      }))
    );
  }
  getSubcategoriesForGender(
    categories: NavCategory[],
    gender: "men" | "women" | "kids"
  ): { category: NavCategory; subs: NavSubcategory[] }[] {
    return categories
      .map(cat => ({
        category: cat,
        subs: cat.subcategories.filter(sub =>
          sub.title.toLowerCase().includes(gender.toLowerCase()) ||
          sub.title.toLowerCase().includes(this.getGenderLabel(gender))
        ),
      }))
      .filter(item => item.subs.length > 0);
  }

  private getGenderLabel(gender: string): string {
    const map: Record<string, string> = {
      men:   "men's",
      women: "women's",
      kids:  "kids",
      girls: "girls",
    };
    return map[gender.toLowerCase()] || gender;
  }

  getSubcategories(categoryId: string): Observable<ApiResponse<NavSubcategory[]>> {
    return this.http.get<ApiResponse<NavSubcategory[]>>(
      API.CATEGORIES.SUBS,
      { params: { categoryId } }
    );
  }
}