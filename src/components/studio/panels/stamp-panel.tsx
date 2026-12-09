import { CheckIcon, XIcon } from "lucide-react";
import { memo, useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { APP_CONFIG } from "@/config/app";
import { cn } from "@/lib/utils";
import type { StampPreset } from "@/themes/types";

interface StampPanelProps {
	readonly stamps: readonly StampPreset[];
	readonly titleText: string;
	readonly stampText: string;
	readonly showStamp: boolean;
	readonly onChangeTitleText: (text: string) => void;
	readonly onChangeStampText: (text: string) => void;
	readonly onToggleShowStamp: (show: boolean) => void;
}

export const StampPanel = memo(function StampPanel({
	stamps,
	titleText,
	stampText,
	showStamp,
	onChangeTitleText,
	onChangeStampText,
	onToggleShowStamp,
}: StampPanelProps) {
	const titleInputId = useId();
	const stampInputId = useId();
	const stampSwitchId = useId();

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center justify-between gap-3 rounded-xl border border-border/75 bg-background/65 px-3.5 py-3">
				<div className="flex flex-col gap-0.5">
					<Label htmlFor={stampSwitchId} className="cursor-pointer text-sm text-foreground">
						Footer title &amp; stamp
					</Label>
					<span className="text-xs text-muted-foreground">
						Customize the print title and bottom-plate inscription
					</span>
				</div>
				<Switch id={stampSwitchId} checked={showStamp} onCheckedChange={onToggleShowStamp} />
			</div>

			<div className="flex flex-col gap-2">
				<div className="flex items-center justify-between gap-2">
					<Label htmlFor={titleInputId} className="text-xs text-accent-silver">
						Main title
					</Label>
					<span className="font-mono text-[11px] text-muted-foreground">
						{titleText.length}/{APP_CONFIG.maxTitleLength}
					</span>
				</div>
				<div className="relative">
					<Input
						id={titleInputId}
						type="text"
						maxLength={APP_CONFIG.maxTitleLength}
						disabled={!showStamp}
						value={titleText}
						onChange={(event) => onChangeTitleText(event.target.value)}
						placeholder="DOOMSDAY"
						className="h-10 rounded-xl border-border/80 bg-background/80 pr-9 font-display text-base tracking-wider uppercase focus-visible:border-white/25 focus-visible:ring-0 sm:text-sm"
					/>
					{showStamp && titleText.length > 0 ? (
						<button
							type="button"
							onClick={() => onChangeTitleText("")}
							aria-label="Clear main title"
							className="booth-tactile absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-elevated hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
						>
							<XIcon aria-hidden="true" className="size-3.5" />
						</button>
					) : null}
				</div>
			</div>

			<div className="flex flex-col gap-2">
				<div className="flex items-center justify-between gap-2">
					<Label htmlFor={stampInputId} className="text-xs text-accent-silver">
						Sub-stamp
					</Label>
					<span className="font-mono text-[11px] text-muted-foreground">
						{stampText.length}/{APP_CONFIG.maxStampLength}
					</span>
				</div>
				<div className="relative">
					<Input
						id={stampInputId}
						type="text"
						maxLength={APP_CONFIG.maxStampLength}
						disabled={!showStamp}
						value={stampText}
						onChange={(event) => onChangeStampText(event.target.value)}
						placeholder="DEC 2026 · EARTH-616"
						className="h-10 rounded-xl border-border/80 bg-background/80 pr-9 font-mono text-base tracking-wide uppercase focus-visible:border-white/25 focus-visible:ring-0 sm:text-sm"
					/>
					{showStamp && stampText.length > 0 ? (
						<button
							type="button"
							onClick={() => onChangeStampText("")}
							aria-label="Clear stamp text"
							className="booth-tactile absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-elevated hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
						>
							<XIcon aria-hidden="true" className="size-3.5" />
						</button>
					) : null}
				</div>
			</div>

			<Separator />

			<div className="flex flex-col gap-2">
				<span className="text-xs font-medium text-muted-foreground">Quick presets</span>
				<div className="grid grid-cols-2 gap-2">
					{stamps.map((preset) => {
						const isSelected = showStamp && preset.text === stampText;
						return (
							<button
								key={preset.id}
								type="button"
								disabled={!showStamp}
								aria-pressed={isSelected}
								onClick={() => onChangeStampText(preset.text)}
								className={cn(
									"booth-tactile flex flex-col gap-1 rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45",
									isSelected
										? "border-white/15 bg-surface-elevated text-foreground"
										: "border-border/75 bg-background/60 text-muted-foreground hover:border-accent-silver/30 hover:text-foreground",
								)}
							>
								<span className="flex items-center justify-between gap-1.5">
									<span className="truncate text-xs font-medium text-foreground">
										{preset.label}
									</span>
									{isSelected ? (
										<CheckIcon aria-hidden="true" className="size-3.5 shrink-0 text-accent-glow" />
									) : null}
								</span>
								<span className="truncate font-mono text-[10px] text-muted-foreground">
									{preset.text}
								</span>
							</button>
						);
					})}
				</div>
			</div>
		</div>
	);
});
