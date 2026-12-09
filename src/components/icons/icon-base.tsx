import type { ReactNode, SVGProps } from "react";

export interface DoomIconProps extends SVGProps<SVGSVGElement> {
	readonly size?: number | string;
}

interface IconBaseProps extends DoomIconProps {
	readonly children: ReactNode;
}

/**
 * Shared SVG wrapper matching Lucide's 24x24 grid, 2px round stroke geometry,
 * and Tailwind `[&_svg]:size-*` sizing contract so custom DOOMBOOTH icons
 * blend uniformly with utility Lucide icons across the app.
 */
export function IconBase({
	size = 24,
	strokeWidth = 2,
	children,
	"aria-hidden": ariaHidden = true,
	...props
}: IconBaseProps) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden={ariaHidden}
			{...props}
		>
			{children}
		</svg>
	);
}
