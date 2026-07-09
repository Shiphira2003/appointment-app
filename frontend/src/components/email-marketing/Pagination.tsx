import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

type PaginationProps = {
    currentPage: number;
    totalPages: number;
    search?: string;
};

const DOTS = "...";

/**
 * Generates the array of page numbers and ellipsis for pagination.
 */
const usePaginationRange = (
    totalPages: number,
    currentPage: number,
    siblingCount = 1
) => {
    return React.useMemo(() => {
        const totalPageNumbers = siblingCount + 5; // firstPage + lastPage + currentPage + 2*DOTS + siblings

        // Case 1: If the number of pages is less than the page numbers we want to show
        if (totalPageNumbers >= totalPages) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
        const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

        const shouldShowLeftDots = leftSiblingIndex > 2;
        const shouldShowRightDots = rightSiblingIndex < totalPages - 1;

        const firstPageIndex = 1;
        const lastPageIndex = totalPages;

        // Case 2: No left dots to show, but right dots to be shown
        if (!shouldShowLeftDots && shouldShowRightDots) {
            let leftItemCount = 3 + 2 * siblingCount;
            let leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
            return [...leftRange, DOTS, totalPages];
        }

        // Case 3: No right dots to show, but left dots to be shown
        if (shouldShowLeftDots && !shouldShowRightDots) {
            let rightItemCount = 3 + 2 * siblingCount;
            let rightRange = Array.from(
                { length: rightItemCount },
                (_, i) => totalPages - rightItemCount + i + 1
            );
            return [firstPageIndex, DOTS, ...rightRange];
        }

        // Case 4: Both left and right dots to be shown
        if (shouldShowLeftDots && shouldShowRightDots) {
            let middleRange = Array.from(
                { length: rightSiblingIndex - leftSiblingIndex + 1 },
                (_, i) => leftSiblingIndex + i
            );
            return [firstPageIndex, DOTS, ...middleRange, DOTS, lastPageIndex];
        }

        return [];
    }, [totalPages, currentPage, siblingCount]);
};

export const Pagination = ({ currentPage, totalPages, search = "" }: PaginationProps) => {
    const paginationRange = usePaginationRange(totalPages, currentPage);

    if (currentPage === 0 || paginationRange.length < 2) {
        return null;
    }

    const createPageLink = (page: number) => `?page=${page}&search=${search}`;

    return (
        <nav className="flex items-center justify-center gap-1">
            <Button asChild variant="outline" size="icon" disabled={currentPage === 1} aria-label="Go to first page">
                <Link href={createPageLink(1)}>
                    <ChevronsLeft className="h-4 w-4" />
                </Link>
            </Button>
            <Button asChild variant="outline" size="default" disabled={currentPage === 1} className="gap-1 pl-2.5" aria-label="Go to previous page">
                <Link href={createPageLink(currentPage - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                </Link>
            </Button>

            {paginationRange.map((pageNumber, index) => {
                if (pageNumber === DOTS) {
                    return <span key={`${pageNumber}-${index}`} className="px-3 py-1.5">&#8230;</span>;
                }

                return (
                    <Button asChild key={pageNumber} variant={pageNumber === currentPage ? "default" : "outline"} size="icon">
                        <Link href={createPageLink(pageNumber as number)}>{pageNumber}</Link>
                    </Button>
                );
            })}

            <Button asChild variant="outline" size="default" disabled={currentPage === totalPages} className="gap-1 pr-2.5" aria-label="Go to next page">
                <Link href={createPageLink(currentPage + 1)}>
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                </Link>
            </Button>
            <Button asChild variant="outline" size="icon" disabled={currentPage === totalPages} aria-label="Go to last page">
                <Link href={createPageLink(totalPages)}>
                    <ChevronsRight className="h-4 w-4" />
                </Link>
            </Button>
        </nav>
    );
};