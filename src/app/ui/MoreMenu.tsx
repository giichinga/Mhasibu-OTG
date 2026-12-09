import React from 'react';
import {Modal, Pressable, View} from 'react-native';
import type {Go} from '../nav';
import {Icon, type IconName} from './icons';
import {T} from './kit';
import {space, useTheme} from './theme';

interface Item {
  icon: IconName;
  label: string;
  badge?: number;
  run: () => void;
}

function MenuRow({item, onClose}: {item: Item; onClose: () => void}) {
  const t = useTheme();
  const press = () => {
    onClose();
    item.run();
  };
  return (
    <Pressable
      onPress={press}
      accessibilityRole="menuitem"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: space.md,
        paddingHorizontal: space.lg,
      }}>
      <Icon
        name={item.icon}
        size={20}
        color={t.icon}
        detail={t.highlight}
      />
      <View style={{flex: 1, marginLeft: space.md}}>
        <T>{item.label}</T>
      </View>
      {item.badge ? (
        <View
          style={{
            backgroundColor: t.danger,
            borderRadius: 10,
            minWidth: 20,
            alignItems: 'center',
            paddingHorizontal: 5,
          }}>
          <T size={11} bold style={{color: '#FFFFFF'}}>
            {String(item.badge)}
          </T>
        </View>
      ) : null}
    </Pressable>
  );
}

/** Dropdown under the "more" button: the screens that do not need their own button. */
export function MoreMenu(props: {
  visible: boolean;
  onClose: () => void;
  go: Go;
  onSync: () => void;
  waiting: number;
}) {
  const t = useTheme();
  const items: Item[] = [
    {icon: 'list', label: 'Activity', run: () => props.go({name: 'activity'})},
    {icon: 'report', label: 'Stats', run: () => props.go({name: 'stats'})},
    {
      icon: 'tag',
      label: 'Label payees',
      badge: props.waiting,
      run: () => props.go({name: 'labels'}),
    },
    {icon: 'refresh', label: 'Sync messages now', run: props.onSync},
    {
      icon: 'mail',
      label: 'Messages that could not be read',
      run: () => props.go({name: 'unparsed'}),
    },
  ];
  return (
    <Modal
      visible={props.visible}
      transparent
      animationType="fade"
      onRequestClose={props.onClose}>
      <Pressable
        onPress={props.onClose}
        style={{flex: 1, backgroundColor: '#0004'}}>
        <View
          style={[
            {
              position: 'absolute',
              top: 64,
              right: space.xl,
              width: 250,
              backgroundColor: t.card,
              borderRadius: 20,
              paddingVertical: space.sm,
            },
            t.shadow,
          ]}>
          {items.map(item => (
            <MenuRow key={item.label} item={item} onClose={props.onClose} />
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}
