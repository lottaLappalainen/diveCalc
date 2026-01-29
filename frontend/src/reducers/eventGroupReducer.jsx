import {
  ADD_GROUP,
  UPDATE_GROUP,
  DELETE_GROUP,
  ADD_EVENT_TO_GROUP,
  REMOVE_EVENT_FROM_GROUP,
  SET_EVENT_GROUPS,
  CLEAR_EVENT_GROUPS
} from "../actions/eventGroupActions";
import { DELETE_EVENT } from "../actions/eventActions";

const initialState = {
  byId: {},
  allIds: [],
};

export default function eventGroupReducer(state = initialState, action) {
  switch (action.type) {
    case SET_EVENT_GROUPS: {
      const groups = Array.isArray(action.payload) ? action.payload : [];
      const byId = {};
      const allIds = [];
      for (const g of groups) {
        const id = g.id;
        byId[id] = { ...g, id };
        allIds.push(id);
      }
      return { byId, allIds };
    }

    case CLEAR_EVENT_GROUPS: {
      return { byId: {}, allIds: [] };
    }

    case ADD_GROUP: {
      const group = action.payload;
      const exists = state.allIds?.includes(group.id);
      const allIds = exists ? state.allIds : [...(state.allIds || []), group.id];
      return {
        byId: { ...(state.byId || {}), [group.id]: group },
        allIds,
      };
    }

    case UPDATE_GROUP: {
      const { groupId, updates } = action.payload;
      const existing = state.byId?.[groupId];
      if (!existing) return state;
      return {
        ...state,
        byId: { ...state.byId, [groupId]: { ...existing, ...updates } },
      };
    }

    case DELETE_GROUP: {
      const groupId = action.payload;
      const { [groupId]: _omit, ...rest } = state.byId || {};
      return {
        byId: rest,
        allIds: (state.allIds || []).filter((id) => id !== groupId),
      };
    }

    case ADD_EVENT_TO_GROUP: {
      const { groupId, eventId } = action.payload;
      const target = state.byId?.[groupId];
      if (!target) return state;

      // Build new byId where eventId is removed from all other groups of the same competition
      const newById = { ...(state.byId || {}) };
      for (const gid of state.allIds || []) {
        const g = newById[gid];
        if (!g) continue;
        const has = (g.eventIds || []).includes(eventId);
        const sameCompetition = g.competitionId === target.competitionId;
        if (has && sameCompetition && gid !== groupId) {
          newById[gid] = {
            ...g,
            eventIds: g.eventIds.filter((id) => id !== eventId),
          };
        }
      }

      // Add to target group (avoid duplicates)
      const nextSet = new Set(target.eventIds || []);
      nextSet.add(eventId);

      newById[groupId] = { ...target, eventIds: Array.from(nextSet) };

      return { ...state, byId: newById };
    }

    case REMOVE_EVENT_FROM_GROUP: {
      const { groupId, eventId } = action.payload;
      const existing = state.byId?.[groupId];
      if (!existing) return state;
      return {
        ...state,
        byId: {
          ...state.byId,
          [groupId]: {
            ...existing,
            eventIds: (existing.eventIds || []).filter((id) => id !== eventId),
          },
        },
      };
    }

    // If an event is deleted, drop it from all groups.
    case DELETE_EVENT: {
      const eventId = action.payload;
      const newById = { ...(state.byId || {}) };
      for (const gid of state.allIds || []) {
        const g = newById[gid];
        if (!g) continue;
        if (Array.isArray(g.eventIds) && g.eventIds.includes(eventId)) {
          newById[gid] = {
            ...g,
            eventIds: g.eventIds.filter((id) => id !== eventId),
          };
        }
      }
      return { ...state, byId: newById };
    }

    default:
      return state;
  }
}
