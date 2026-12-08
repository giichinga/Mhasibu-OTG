import React, {useState} from 'react';
import {Modal, ScrollView, View} from 'react-native';
import {useEngine} from '../engineContext';
import {AppTextInput, Button, Chip, T} from './kit';
import {space, useTheme} from './theme';

interface Props {
  visible: boolean;
  title: string;
  onPick: (category: string) => void;
  onClose: () => void;
}

/** Pick an existing category or type a new one (this is how custom billers get their category). */
export function CategoryPicker(props: Props) {
  const engine = useEngine();
  const t = useTheme();
  const [draft, setDraft] = useState('');
  const pick = (name: string) => {
    setDraft('');
    props.onPick(name.trim());
  };
  return (
    <Modal
      visible={props.visible}
      animationType="slide"
      transparent
      onRequestClose={props.onClose}>
      <View
        style={{flex: 1, justifyContent: 'flex-end', backgroundColor: '#000A'}}>
        <View
          style={{
            backgroundColor: t.card,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            padding: space.lg,
            maxHeight: '80%',
          }}>
          <T size={18} bold style={{marginBottom: space.md}}>
            {props.title}
          </T>
          <AppTextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="New category name"
            placeholderTextColor={t.sub}
            style={{
              color: t.text,
              borderColor: t.border,
              borderWidth: 1,
              borderRadius: 12,
              padding: space.md,
              marginBottom: space.md,
            }}
          />
          <Button title="Use new category" onPress={() => pick(draft)} />
          <ScrollView
            style={{marginTop: space.md}}
            contentContainerStyle={{flexDirection: 'row', flexWrap: 'wrap'}}>
            {engine.knownCategories().map(c => (
              <Chip key={c} label={c} onPress={() => pick(c)} />
            ))}
          </ScrollView>
          <Button title="Cancel" ghost onPress={props.onClose} />
        </View>
      </View>
    </Modal>
  );
}
