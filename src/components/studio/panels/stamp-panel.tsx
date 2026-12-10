import { CheckIcon, XIcon } from "lucide-react";
import { memo, useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { APP_CONFIG, TICKET_FORMATS, TICKET_LIMITS } from "@/config/app";
import { cn } from "@/lib/utils";
import type { CinemaTicketStamp, StampPreset } from "@/themes/types";

interface StampPanelProps {
	readonly stamps: readonly StampPreset[];
	readonly titleText: string;
	readonly stampText: string;
	readonly showStamp: boolean;
	readonly ticketStamp: CinemaTicketStamp;
	readonly onChangeTitleText: (text: string) => void;
	readonly onChangeStampText: (text: string) => void;
	readonly onToggleShowStamp: (show: boolean) => void;
	readonly onUpdateTicketStamp: (patch: Partial<CinemaTicketStamp>) => void;
}

export const StampPanel = memo(function StampPanel({
	stamps,
	titleText,
	stampText,
	showStamp,
	ticketStamp,
	onChangeTitleText,
	onChangeStampText,
	onToggleShowStamp,
	onUpdateTicketStamp,
}: StampPanelProps) {
	const titleInputId = useId();
	const stampInputId = useId();
	const stampSwitchId = useId();
	const ticketSwitchId = useId();
	const ticketDateId = useId();
	const ticketRowId = useId();
	const ticketSeatId = useId();
	const ticketTheaterId = useId();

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

			{/* Cinema Ticket Stub Overlay */}
			<div className="flex flex-col gap-3">
				<div className="flex items-center justify-between gap-3 rounded-xl border border-border/75 bg-background/65 px-3.5 py-3">
					<div className="flex flex-col gap-0.5">
						<Label htmlFor={ticketSwitchId} className="cursor-pointer text-sm text-foreground">
							Cinema ticket stub
						</Label>
						<span className="text-xs text-muted-foreground">
							Add an IMAX · Date · Row/Seat admit-one ticket badge
						</span>
					</div>
					<Switch
						id={ticketSwitchId}
						checked={ticketStamp.enabled}
						onCheckedChange={(enabled) => onUpdateTicketStamp({ enabled })}
					/>
				</div>

				<div
					className={cn(
						"flex flex-col gap-3 transition-opacity duration-150",
						!ticketStamp.enabled && "opacity-45",
					)}
				>
					<div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Screening format">
						{TICKET_FORMATS.map((fmt) => {
							const isSelected = ticketStamp.format === fmt;
							return (
								<button
									key={fmt}
									type="button"
									disabled={!ticketStamp.enabled}
									aria-pressed={isSelected}
									onClick={() => onUpdateTicketStamp({ format: fmt })}
									className={cn(
										"booth-tactile h-8 rounded-lg border px-1.5 font-mono text-[11px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none",
										isSelected
											? "border-white/15 bg-surface-elevated text-accent-glow"
											: "border-border/75 bg-background/60 text-muted-foreground hover:border-white/15 hover:text-foreground",
									)}
								>
									{fmt}
								</button>
							);
						})}
					</div>

					<div className="grid grid-cols-4 gap-2">
						<div className="col-span-2 flex flex-col gap-1">
							<Label htmlFor={ticketDateId} className="text-[11px] text-accent-silver">
								Date
							</Label>
							<Input
								id={ticketDateId}
								type="text"
								maxLength={TICKET_LIMITS.maxDateLength}
								disabled={!ticketStamp.enabled}
								value={ticketStamp.date}
								onChange={(event) => onUpdateTicketStamp({ date: event.target.value })}
								placeholder="DEC 16"
								className="h-9 rounded-lg border-border/80 bg-background/80 font-mono text-base uppercase focus-visible:border-white/25 focus-visible:ring-0 sm:text-xs"
							/>
						</div>
						<div className="flex flex-col gap-1">
							<Label htmlFor={ticketRowId} className="text-[11px] text-accent-silver">
								Row
							</Label>
							<Input
								id={ticketRowId}
								type="text"
								maxLength={TICKET_LIMITS.maxRowLength}
								disabled={!ticketStamp.enabled}
								value={ticketStamp.row}
								onChange={(event) => onUpdateTicketStamp({ row: event.target.value })}
								placeholder="H"
								className="h-9 rounded-lg border-border/80 bg-background/80 text-center font-mono text-base uppercase focus-visible:border-white/25 focus-visible:ring-0 sm:text-xs"
							/>
						</div>
						<div className="flex flex-col gap-1">
							<Label htmlFor={ticketSeatId} className="text-[11px] text-accent-silver">
								Seat
							</Label>
							<Input
								id={ticketSeatId}
								type="text"
								maxLength={TICKET_LIMITS.maxSeatLength}
								disabled={!ticketStamp.enabled}
								value={ticketStamp.seat}
								onChange={(event) => onUpdateTicketStamp({ seat: event.target.value })}
								placeholder="12"
								className="h-9 rounded-lg border-border/80 bg-background/80 text-center font-mono text-base uppercase focus-visible:border-white/25 focus-visible:ring-0 sm:text-xs"
							/>
						</div>
					</div>

					<div className="flex flex-col gap-1">
						<div className="flex items-center justify-between gap-2">
							<Label htmlFor={ticketTheaterId} className="text-[11px] text-accent-silver">
								Cinema / Screen
							</Label>
							<button
								type="button"
								disabled={!ticketStamp.enabled}
								onClick={() => onUpdateTicketStamp({ x: 0.72, y: 0.78, scale: 0.42, rotation: -3 })}
								className="booth-tactile rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none"
							>
								Reset position
							</button>
						</div>
						<Input
							id={ticketTheaterId}
							type="text"
							maxLength={TICKET_LIMITS.maxTheaterLength}
							disabled={!ticketStamp.enabled}
							value={ticketStamp.theater}
							onChange={(event) => onUpdateTicketStamp({ theater: event.target.value })}
							placeholder="SCREEN 01"
							className="h-9 rounded-lg border-border/80 bg-background/80 font-mono text-base uppercase focus-visible:border-white/25 focus-visible:ring-0 sm:text-xs"
						/>
						<p className="text-[11px] text-muted-foreground">
							Drag directly on the print to position · Use corner handle to resize &amp; tilt
						</p>
					</div>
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
