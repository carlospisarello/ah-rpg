import type { DropZone } from "../utils/structuredScene";
import type { ComponentType, ReactNode } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SettingsIcon from "@mui/icons-material/Settings";
import type { SvgIconProps } from "@mui/material";

export interface GroupReorderProps {
  isDragging: boolean;
  isDropTarget: boolean;
  onDragStart: () => void;
  onDragOver: () => void;
  onDrop: () => void;
  onDragEnd: () => void;
}

interface CharacterGroupProps {
  name: string;
  /** Number of characters shown in the group */
  count: number;
  /** Only the GM sees the characters hidden from the players */
  hiddenCount?: number;
  Icon: ComponentType<SvgIconProps> | undefined;
  /** Only the GM can change the settings of a group */
  onSettings?: () => void;
  /** Whether the group is playing its turn */
  isActive?: boolean;
  /** Only the GM can change the order of the groups */
  reorder?: GroupReorderProps;
  children: ReactNode;
  zone?: DropZone | null;
}

export function CharacterGroup({
  name,
  count,
  hiddenCount,
  Icon,
  onSettings,
  isActive,
  reorder,
  children,
  zone,
}: CharacterGroupProps) {
  return (
    <Box>
      <Accordion
        defaultExpanded
        disableGutters={zone !== "round" && zone !== null}
        sx={{
          border: 2,
          borderColor: isActive ? "primary.main" : "transparent",
          opacity: reorder?.isDragging ? 0.5 : 1,
          outline: reorder?.isDropTarget ? "2px dashed" : "none",
        }}
        onDragOver={
          reorder
            ? (e) => {
                // Allows the drop, otherwise the browser doesn't fire it
                e.preventDefault();
                // The zone holding the group has its own drop handlers
                e.stopPropagation();
                reorder.onDragOver();
              }
            : undefined
        }
        onDrop={
          reorder
            ? (e) => {
                e.stopPropagation();
                reorder.onDrop();
              }
            : undefined
        }
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          draggable={!!reorder}
          onDragStart={
            reorder
              ? (e) => {
                  // Firefox doesn't start the drag without some data
                  e.dataTransfer.setData("text/plain", name);
                  e.dataTransfer.effectAllowed = "move";
                  reorder.onDragStart();
                }
              : undefined
          }
          onDragEnd={reorder?.onDragEnd}
        >
          <Stack direction="row" spacing={1} alignItems="center" width="100%">
            {reorder && <DragIndicatorIcon sx={{ cursor: "grab" }} />}
            {Icon && <Icon />}
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              {name} ({count}
              {!!hiddenCount && `, ${hiddenCount} hidden`})
            </Typography>
            {onSettings && (
              <IconButton
                size="small"
                aria-label="Group settings"
                // Keeps the click from toggling the accordion
                onClick={(e) => {
                  e.stopPropagation();
                  onSettings();
                }}
              >
                <SettingsIcon />
              </IconButton>
            )}
          </Stack>
        </AccordionSummary>
        <AccordionDetails>
          <Stack spacing={2}>{children}</Stack>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
